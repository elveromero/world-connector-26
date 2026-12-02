import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { assistantPolicy } from "@/lib/assistant-policy";
import {
  messageSchema,
  messageText,
  ownedBy,
  type ConsultationMessage,
} from "@/lib/chat-contract";
import type { Database } from "@/integrations/supabase/types";
import { freeChatRequest, openRouterFailure } from "@/lib/free-models";

export const Route = createFileRoute("/api/consult")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const input = z
          .object({ threadId: z.uuid(), text: z.string().trim().min(1).max(20000), model: z.string().min(1).max(200) })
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
        const apiKey = process.env["OPENROUTER_API_KEY"];
        if (!apiKey) return Response.json({ error: "El titular debe configurar el secreto OPENROUTER_API_KEY para conectar el chat." }, { status: 503 });
        const { currentFreeModels, privateOpenRouter, providerStatus } = await import("@/lib/openrouter.server");
        try {
          const models = await currentFreeModels();
          if (!models.some((model) => model.id === input.data.model)) {
            return Response.json({ error: "El modelo seleccionado ya no cumple las condiciones gratuitas o no está disponible. Actualiza el catálogo y elige una variante :free con ambos precios en cero." }, { status: 400 });
          }
        } catch {
          return Response.json({ error: "No se pudo verificar el catálogo de OpenRouter. La consulta no se envió; vuelve a intentarlo." }, { status: 503 });
        }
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
            let failureMessage = "";
            try {
              const result = await privateOpenRouter(apiKey).chat.send(
                { chatRequest: freeChatRequest(input.data.model, [
                  { role: "system", content: assistantPolicy + "\nEn esta conexión no tienes herramientas de búsqueda web ni acceso a documentos internos. No afirmes haber buscado o verificado fuentes; no generes citas ni enlaces supuestos. Identifica el análisis como orientación general no contrastada cuando corresponda." },
                  ...history.map((m) => ({ role: m.role, content: messageText(m) })),
                ]) },
                { signal: request.signal },
              );
              for await (const event of result) {
                if (event.error) {
                  failureMessage = openRouterFailure(event.error.code);
                  throw new Error("Provider stream failed");
                }
                const choice = event.choices.find((choice) => choice.index === 0);
                if (choice?.delta.content) {
                  text += choice.delta.content;
                  send({ type: "delta", text: choice.delta.content });
                }
                if (choice?.finishReason === "stop") complete = true;
                else if (choice?.finishReason) {
                  failureMessage = choice.finishReason === "length"
                    ? "El modelo alcanzó su límite de respuesta. El texto parcial no se guardó; reduce la extensión de la consulta."
                    : "El modelo no pudo completar esta respuesta. El texto parcial no se guardó.";
                  throw new Error("Incomplete provider response");
                }
              }
              if (!complete || !text.trim() || request.signal.aborted) throw new Error("Incomplete response");
              const assistant: ConsultationMessage = {
                id: crypto.randomUUID(),
                role: "assistant",
                parts: [
                  { type: "text", text },
                ],
              };
              const persisted = await db
                .from("consultation_messages")
                .insert({ thread_id: thread.id, user_id: userId, ui_message: assistant });
              if (persisted.error) {
                failureMessage = "El análisis se generó pero no pudo guardarse. Copia el resultado antes de salir.";
                throw new Error("Persistence failed");
              }
              send({ type: "done" });
            } catch (error) {
              // Never log SDK error objects, request headers, bodies or credential details.
              send({ type: "error", message: failureMessage || openRouterFailure(providerStatus(error)) });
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
