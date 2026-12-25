import { defineConfig, devices } from "@playwright/test";
const url = "http://localhost:3100";
export default defineConfig({
  testDir: "tests/e2e", outputDir: "test-results", workers: 3, fullyParallel: true, timeout: 45_000, reporter: [["list"]],
  globalSetup: "./tests/e2e/setup.ts",
  use: { baseURL: url, locale: "en-US", trace: "retain-on-failure", channel: process.env.E2E_BROWSER ?? (process.platform === "win32" ? "msedge" : undefined) },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 } } },
  ],
  webServer: { command: "npx next start -p 3100", url: url + "/icon.svg", env: { DATABASE_URL: "postgresql://sikai@127.0.0.1:54329/sikai_e2e", APP_URL: "" }, reuseExistingServer: false },
});
