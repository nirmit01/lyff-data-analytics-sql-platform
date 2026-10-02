import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Teach vitest the `@/` alias that tsconfig and Next already understand.
 *
 * Without it, importing anything from `src/lib/plan-service.ts` fails to
 * resolve — so the pure, worth-testing functions in modules that happen to also
 * touch Prisma were untestable, and the workaround was to move them somewhere
 * alias-free. That worked once; doing it a second time would mean shaping the
 * code around a missing three-line config.
 *
 * Resolution only. Nothing else about how the suite runs changes.
 */
export default defineConfig({
  resolve: {
    alias: { "@": resolve(__dirname, "src") },
  },
});
