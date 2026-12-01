import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { assistantPolicy } from "@/lib/assistant-policy";
import {
  messageSchema,
  messageText,
  verifiedCitation,
  ownedBy,
  type ConsultationMessage,
} from "@/lib/chat-contract";
import type { Database } from "@/integrations/supabase/types";

export const Route = createFileRoute("/api/consult")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const input = z
          .object({ threadId: z.uuid(), text: z.string().trim().min(1).max(20000) })
          .safeParse(await request.json().catch(() => null));
        if (!input.success) return Response.json({ error: "Consulta no válida." }, { status: 400 });
        const url = process.env["SUPABASE_URL"];
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
        const authorization = request.headers.get("authorization");
        if (!url || !key || !authorization?.startsWith("Bearer "))
          return Response.json({ error: "Inicia sesión para consultar." }, { status: 401 });
        const db = createClient<Database>(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: {
            headers: { Authorization: authorization },
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              headers.set("apikey", key);
              return fetch(input, { ...init, headers });
            },
          },
        });
        const { data: identity, error: authError } = await db.auth.getUser(authorization.slice(7));
        if (authError || !identity.user)
          return Response.json({ error: "La sesión ha caducado." }, { status: 401 });
        const userId = identity.user.id;
        const { data: thread, error: threadError } = await db
          .from("consultation_threads")
          .select("id,title,user_id")
          .eq("id", input.data.threadId)
          .eq("user_id", userId)
          .single();
        if (threadError || !thread || !ownedBy(thread, userId))
          return Response.json({ error: "Conversación no disponible." }, { status: 404 });
        const userMessage: ConsultationMessage = {
          id: crypto.randomUUID(),
          role: "user",
          parts: [{ type: "text", text: input.data.text }],
        };
        const saved = await db
          .from("consultation_messages")
          .insert({ thread_id: thread.id, user_id: userId, ui_message: userMessage });
        if (saved.error)
          return Response.json({ error: "No fue posible guardar la consulta." }, { status: 500 });
        const updated = await db
          .from("consultation_threads")
          .update({
            updated_at: new Date().toISOString(),
            ...(thread.title === "Nueva consulta" ? { title: input.data.text.slice(0, 80) } : {}),
          })
          .eq("id", thread.id)
          .eq("user_id", userId);
        if (updated.error)
          return Response.json(
            { error: "No fue posible actualizar el historial." },
            { status: 500 },
          );
        const history: ConsultationMessage[] = [];
        for (let start = 0; ; start += 1000) {
          const rows = await db
            .from("consultation_messages")
            .select("ui_message")
            .eq("thread_id", thread.id)
            .eq("user_id", userId)
            .order("created_at")
            .order("id")
            .range(start, start + 999);
          if (rows.error)
            return Response.json(
              { error: "No fue posible recuperar el contexto." },
              { status: 500 },
            );
          for (const row of rows.data) history.push(messageSchema.parse(row.ui_message));
          if (rows.data.length < 1000) break;
        }
        const encoder = new TextEncoder();
        const body = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (event: unknown) => {
              try {
                controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
              } catch {
                /* The user closed the stream. */
              }
            };
            let text = "";
            let complete = false;
            const sources: ConsultationMessage["parts"] = [];
            let searchState: "input-available" | "output-available" | "output-error" | undefined;
            const { streamResponse, GatewayError } = await import("@lovable.dev/ai-gateway");
            try {
              const result = await streamResponse(
                {
                  model: "openai/gpt-6-astra",
                  instructions: assistantPolicy,
                  reasoning: { effort: "low" },
                  tools: [{ type: "web_search" }],
                  input: history.map((m) =>
                    m.role === "user"
                      ? { role: "user" as const, content: messageText(m) }
                      : {
                          role: "assistant" as const,
                          content: [
                            { type: "output_text" as const, text: messageText(m), annotations: [] },
                          ],
                        },
                  ),
                },
                { signal: request.signal },
              );
              for await (const event of result) {
                if (event.type === "response.output_text.delta") {
                  text += event.delta;
                  send({ type: "delta", text: event.delta });
                }
                if (event.type === "response.refusal.delta") {
                  text += event.delta;
                  send({ type: "delta", text: event.delta });
                }
                if (
                  event.type === "response.web_search_call.in_progress" ||
                  event.type === "response.web_search_call.searching"
                ) {
                  searchState = "input-available";
                  send({ type: "tool", state: searchState });
                }
                if (event.type === "response.web_search_call.completed") {
                  searchState = "output-available";
                  send({ type: "tool", state: searchState });
                }
                if (
                  event.type === "response.output_text.annotation.added" &&
                  event.annotation?.type === "url_citation" &&
                  verifiedCitation(event.annotation.url)
                ) {
                  const annotation = event.annotation;
                  if (!sources.some((s) => s.type === "source-url" && s.url === annotation.url)) {
                    const source = {
                      type: "source-url" as const,
                      sourceId: crypto.randomUUID(),
                      url: annotation.url,
                      title: annotation.title,
                    };
                    sources.push(source);
                    send({ type: "source", source });
                  }
                }
                if (event.type === "response.completed") complete = true;
                if (event.type === "response.incomplete")
                  throw new Error("La respuesta no se completó.");
              }
              if (!complete || !text) throw new Error("No se recibió un análisis completo.");
              const assistant: ConsultationMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                parts: [
                  ...(searchState
                    ? [
                        {
                          type: "dynamic-tool" as const,
                          toolName: "Consulta de fuentes",
                          toolCallId: crypto.randomUUID(),
                          state: searchState,
                          input: input.data.text,
                          output: `${sources.length} fuentes citadas.`,
                        },
                      ]
                    : []),
                  { type: "text", text },
                  ...sources,
                ],
              };
              const persisted = await db
                .from("consultation_messages")
                .insert({ thread_id: thread.id, user_id: userId, ui_message: assistant });
              if (persisted.error)
                throw new Error(
                  "El análisis se generó pero no pudo guardarse. Copia el resultado antes de salir.",
                );
              send({ type: "done" });
            } catch (error) {
              if (error instanceof GatewayError)
                console.error("consultation_gateway", {
                  code: error.code,
                  ids: error.ids,
                  outcome: error.outcome,
                });
              else
                console.error(
                  "consultation_failure",
                  error instanceof Error ? error.message : "Unknown failure",
                );
              const message =
                error instanceof GatewayError && error.httpStatus === 402
                  ? "Los créditos de IA disponibles se han agotado. El titular debe añadir créditos para continuar."
                  : error instanceof GatewayError
                    ? "No se pudo completar el análisis. Conservamos tu consulta; no se repetirá automáticamente."
                    : error instanceof Error
                      ? error.message
                      : "No fue posible completar el análisis.";
              send({ type: "error", message });
            } finally {
              try {
                controller.close();
              } catch {
                /* Already closed. */
              }
            }
          },
        });
        return new Response(body, {
          headers: {
            "Content-Type": "application/x-ndjson; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
