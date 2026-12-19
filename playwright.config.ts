import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  workers: 2,
  timeout: 18000,
  use: {
    channel: process.env.PW_CHANNEL ?? "chrome",
    viewport: { width: 1440, height: 1000 },
    offline: true,
    actionTimeout: 4000,
  },
});
