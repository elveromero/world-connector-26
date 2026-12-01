import { z } from "zod";
export const citationSchema = z.object({
  type: z.literal("source-url"),
  sourceId: z.string(),
  url: z.url(),
  title: z.string(),
});
export const messageSchema = z.object({
  id: z.string(),
  role: z.enum(["user", "assistant"]),
  parts: z.array(
    z.discriminatedUnion("type", [
      z.object({ type: z.literal("text"), text: z.string() }),
      citationSchema,
      z.object({
        type: z.literal("dynamic-tool"),
        toolName: z.string(),
        toolCallId: z.string(),
        state: z.enum(["input-available", "output-available", "output-error"]),
        input: z.string(),
        output: z.string().optional(),
        errorText: z.string().optional(),
      }),
    ]),
  ),
});
export type ConsultationMessage = z.infer<typeof messageSchema>;
export function messageText(message: ConsultationMessage) {
  return message.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("\n");
}
export function ownedBy(row: { user_id: string }, userId: string) {
  return row.user_id === userId;
}
export function verifiedCitation(url: string) {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}
export const streamEventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("delta"), text: z.string() }),
  z.object({
    type: z.literal("tool"),
    state: z.enum(["input-available", "output-available", "output-error"]),
  }),
  z.object({ type: z.literal("source"), source: citationSchema }),
  z.object({ type: z.literal("done") }),
  z.object({ type: z.literal("error"), message: z.string() }),
]);
