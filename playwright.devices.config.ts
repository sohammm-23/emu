import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://localhost:3000";

// CI runners are headless with no GPU; give Chromium a software WebGL path
// so engine boot matches what real user machines get.
const ciChromiumArgs = process.env.CI
  ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
  : [];

export default defineConfig({
  testDir: "./tests/devices",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 180_000,
  expect: { timeout: 30_000 },
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report-devices" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"], launchOptions: { args: ciChromiumArgs } } },
    { name: "firefox-desktop", use: {
      ...devices["Desktop Firefox"],
      // Headless CI Firefox fails to create a WebGL context when it is
      // out-of-process (engine aborts with "GL.contexts is undefined").
      // Force in-process software WebGL so the boot matches desktop Firefox.
      launchOptions: {
        firefoxUserPrefs: {
          "webgl.out-of-process": false,
          "webgl.out-of-process.worker": false,
          "webgl.disable": false,
          "webgl.disable-software-rendering": false,
          "gfx.webrender.software": true,
        },
      },
    } },
    { name: "webkit-desktop", use: { ...devices["Desktop Safari"] } },
    { name: "android-chrome", use: { ...devices["Pixel 7"], launchOptions: { args: ciChromiumArgs } } },
    { name: "ios-safari", use: { ...devices["iPhone 15"] } },
    { name: "throttled-chromium", use: { ...devices["Desktop Chrome"], launchOptions: { args: ciChromiumArgs } } },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
