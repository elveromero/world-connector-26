import { z } from "zod";

export const preferredModel = "baidu/ernie-5.5-flash-preview:free";
export const catalogModelSchema = z.object({
  id: z.string(),
  name: z.string(),
  endpoints: z.array(z.string()),
  pricing: z.object({ prompt: z.string(), completion: z.string() }),
  architecture: z.object({
    input_modalities: z.array(z.string()),
    output_modalities: z.array(z.string()),
  }),
});
export type CatalogModel = z.infer<typeof catalogModelSchema>;
export type FreeModel = { id: string; name: string };

function zeroPrice(value: string) {
  return value.trim().length > 0 && Number.isFinite(Number(value)) && Number(value) === 0;
}
export function isFreeTextModel(model: CatalogModel) {
  return (
    model.id.endsWith(":free") &&
    model.endpoints.includes("/api/v1/chat/completions") &&
    zeroPrice(model.pricing.prompt) &&
    zeroPrice(model.pricing.completion) &&
    model.architecture.input_modalities.includes("text") &&
    model.architecture.output_modalities.includes("text")
  );
}
export function freeTextModels(catalog: unknown[]): FreeModel[] {
  return catalog.flatMap((entry) => {
    const parsed = catalogModelSchema.safeParse(entry);
    return parsed.success && isFreeTextModel(parsed.data)
      ? [{ id: parsed.data.id, name: parsed.data.name }]
      : [];
  }).sort((a, b) => a.id === preferredModel ? -1 : b.id === preferredModel ? 1 : a.name.localeCompare(b.name));
}

export function freeChatRequest(model: string, messages: { role: "system" | "user" | "assistant"; content: string }[]) {
  return {
    model,
    messages,
    stream: true as const,
    provider: { allowFallbacks: false, maxPrice: { prompt: "0", completion: "0", request: "0" } },
  };
}

export function openRouterFailure(status?: number) {
  if (status === 429) return "Se alcanzó el límite de OpenRouter para este modelo gratuito. Espera antes de volver a intentarlo o elige otro modelo gratuito.";
  if (status === 401 || status === 403) return "OpenRouter rechazó el acceso. El titular debe revisar el secreto OPENROUTER_API_KEY y los permisos de su cuenta.";
  if (status === 402) return "OpenRouter exige saldo o permisos adicionales para esta solicitud. No se usará un modelo de pago; revisa tu cuenta o selecciona otro modelo gratuito.";
  if (status === 404 || status === 503 || status === 502) return "El modelo gratuito no está disponible ahora. Puedes intentarlo más tarde o seleccionar otro modelo gratuito.";
  if (status === 400 || status === 413) return "El modelo no puede procesar esta consulta o su historial. Reduce la extensión o inicia otra conversación.";
  return "No se pudo completar la conexión con OpenRouter. Tu consulta se conserva si ya fue enviada; no se repetirá automáticamente.";
}