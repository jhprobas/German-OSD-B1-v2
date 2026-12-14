import { defineConfig, devices } from "@playwright/test";
// Tests run against the static export in out/ (run `npm run build` first).
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: false,
  reporter: [["list"]],
  // Uses a locally installed Chromium when CHROME_PATH is set (e.g. in a sandbox without browser downloads).
  use: { baseURL: "http://127.0.0.1:4321", trace: "off", launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {} },
  webServer: { command: "python3 -m http.server 4321 --bind 127.0.0.1 --directory out", url: "http://127.0.0.1:4321/", reuseExistingServer: true },
  projects: [
    { name: "phone", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 }, browserName: "chromium" } },
  ],
});
