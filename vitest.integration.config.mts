import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  envDir: false,
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    clearMocks: true,
    environment: "node",
    include: ["tests/integration/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    setupFiles: ["./vitest.integration.setup.ts"],
  },
});
