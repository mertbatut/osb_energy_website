import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 4,
  timeout: 60000,
  expect: { timeout: 10000 },
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
  use: { baseURL: process.env.TEST_BASE_URL || "http://127.0.0.1:5173", headless: true },
  projects: [360, 390, 1280, 1440].map((width) => ({
    name: String(width),
    use: { viewport: { width, height: width < 500 ? 844 : 900 } },
  })),
});
