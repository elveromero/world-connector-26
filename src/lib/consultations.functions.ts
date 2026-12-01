import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { messageSchema } from "./chat-contract";
export const listThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("consultation_threads")
      .select("id,title,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("No fue posible cargar el historial.");
    return data;
  });
export const newThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("consultation_threads")
      .insert({ user_id: context.userId })
      .select("id")
      .single();
    if (error || !data) throw new Error("No fue posible crear la conversación.");
    return data;
  });
export const loadThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const { data: thread, error } = await context.supabase
      .from("consultation_threads")
      .select("id,title")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .single();
    if (error || !thread) throw new Error("Esta conversación no está disponible en tu cuenta.");
    const messages = [];
    for (let start = 0; ; start += 1000) {
      const result = await context.supabase
        .from("consultation_messages")
        .select("ui_message")
        .eq("thread_id", data.id)
        .eq("user_id", context.userId)
        .order("created_at")
        .order("id")
        .range(start, start + 999);
      if (result.error) throw new Error("No fue posible recuperar los mensajes.");
      for (const row of result.data) messages.push(messageSchema.parse(row.ui_message));
      if (result.data.length < 1000) break;
    }
    return { ...thread, messages };
  });
export const removeThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.uuid() }))
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("consultation_threads")
      .delete()
      .eq("id", data.id)
      .eq("user_id", context.userId);
    if (result.error) throw new Error("No fue posible eliminar la conversación.");
    return { ok: true };
  });
export const submitContact = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      name: z.string().min(2),
      organization: z.string().min(2),
      email: z.email(),
      subject: z.string().min(2),
      message: z.string().min(10),
    }),
  )
  .handler(async ({ context, data }) => {
    const result = await context.supabase
      .from("contact_requests")
      .insert({ ...data, user_id: context.userId });
    if (result.error) throw new Error("No fue posible guardar la solicitud. Inténtalo de nuevo.");
    return { ok: true };
  });
