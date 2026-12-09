import "dotenv/config";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  webServer: {
    command: "node --experimental-strip-types src/server/demo-api.ts",
    url: "http://127.0.0.1:3001/health",
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: process.env.API_BASE_URL ?? "http://127.0.0.1:3001",
    extraHTTPHeaders: {
      Accept: "application/json",
    },
    trace: "retain-on-failure",
  },
});
