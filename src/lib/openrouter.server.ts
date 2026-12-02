import { OpenRouter } from "@openrouter/sdk";
import { freeTextModels } from "./free-models";

// Public catalog only. Do not attach the private API key to catalog requests.
export async function currentFreeModels() {
  const sdk = new OpenRouter({ retryConfig: { strategy: "none" } });
  const entries = [];
  for await (const page of await sdk.models.list()) {
    for (const model of page.result.data) {
      entries.push({
        ...model,
        architecture: {
          input_modalities: model.architecture.inputModalities,
          output_modalities: model.architecture.outputModalities,
        },
      });
    }
  }
  return freeTextModels(entries);
}

export function privateOpenRouter(apiKey: string) {
  return new OpenRouter({ apiKey, retryConfig: { strategy: "none" } });
}

export function providerStatus(error: unknown): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  if ("statusCode" in error && typeof error.statusCode === "number") return error.statusCode;
  return undefined;
}