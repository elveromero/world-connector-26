import { createServerFn } from "@tanstack/react-start";
import { currentFreeModels } from "./openrouter.server";

export const listFreeModels = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return { models: await currentFreeModels(), error: "" };
  } catch {
    return { models: [], error: "No se pudo consultar el catálogo de OpenRouter. Vuelve a intentarlo; no se usarán modelos de pago." };
  }
});