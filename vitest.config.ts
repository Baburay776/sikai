import { defineConfig } from "vitest/config";
import path from "node:path";
const alias = { "@": path.resolve(import.meta.dirname, "src"), "server-only": path.resolve(import.meta.dirname, "tests/empty.ts") };
export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: "unit", include: ["tests/unit/**/*.test.ts"] } },
      { resolve: { alias }, test: { name: "integration", include: ["tests/integration/**/*.test.ts"], globalSetup: "tests/integration/setup.ts", fileParallelism: false,
        env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgresql://sikai@127.0.0.1:54329/sikai_test" } } },
    ],
  },
});
