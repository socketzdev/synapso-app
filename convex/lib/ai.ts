import { AI_MODELS } from "./constants";
import type { LanguageModel } from "ai";

/**
 * Creates a compatible model wrapper for specific providers (like Groq)
 * that may have non-standard response formats or missing metadata.
 * 
 * Sanitizes finishReason, usage tokens, and ensures specification version.
 */
export function getCompatibleModel(model: LanguageModel): LanguageModel {
  return new Proxy(model as any, {
    get(target, prop, receiver) {
      if (prop === "specificationVersion") return AI_MODELS.COMPATIBILITY_VERSION;

      const original = Reflect.get(target, prop, receiver);
      if (
        typeof original === "function" &&
        (prop === "doStream" || prop === "doGenerate")
      ) {
        return async (...args: any[]) => {
          const result = await original.apply(target, args);
          
          const sanitizeFinishReason = (reason: any) =>
            typeof reason === "string" ? reason : "unknown";
            
          const sanitizeUsage = (usage: any) => {
            if (!usage) return usage;
            const toNum = (v: any) => {
              if (typeof v === "number") return v;
              if (v && typeof v === "object" && typeof v.total === "number")
                return v.total;
              return 0;
            };
            const prompt = toNum(usage.promptTokens ?? usage.inputTokens);
            const completion = toNum(usage.completionTokens ?? usage.outputTokens);
            return {
              promptTokens: prompt,
              completionTokens: completion,
              totalTokens: toNum(usage.totalTokens) || prompt + completion,
            };
          };

          if (prop === "doGenerate") {
            return {
              ...result,
              finishReason: sanitizeFinishReason(result.finishReason),
              usage: sanitizeUsage(result.usage),
            };
          }

          if (prop === "doStream") {
            const originalStream = result.stream;
            const transformedStream = new ReadableStream({
              async start(controller) {
                const reader = originalStream.getReader();
                try {
                  while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    if (value && value.type === "finish") {
                      value.finishReason = sanitizeFinishReason(value.finishReason);
                      value.usage = sanitizeUsage(value.usage);
                    }
                    controller.enqueue(value);
                  }
                } catch (e) {
                  controller.error(e);
                } finally {
                  controller.close();
                  reader.releaseLock();
                }
              },
            });
            return { ...result, stream: transformedStream };
          }
          return result;
        };
      }
      return original;
    },
  }) as LanguageModel;
}
