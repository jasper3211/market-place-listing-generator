import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Resolve the "@/..." path alias (from tsconfig) to the project root.
const root = fileURLToPath(new URL(".", import.meta.url));

// Unit tests run in a Node environment (pure logic + zod, no DOM needed).
export default defineConfig({
  resolve: {
    alias: { "@": root.replace(/\/$/, "") },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary"],
      include: [
        "lib/prompts.ts",
        "lib/image.ts",
        "lib/api-errors.ts",
        "types/listing.ts",
      ],
    },
  },
});
