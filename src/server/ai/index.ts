import "server-only";
import { MockAiProvider } from "@/server/ai/mock";
import type { AiProvider } from "@/server/ai/types";

/** AI_PROVIDER picks the provider (only "mock" exists until one is chosen); AI_MODEL names the model. */
export function getAiProvider(): AiProvider {
  return new MockAiProvider();
}
