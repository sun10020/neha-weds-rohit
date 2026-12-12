import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const MOCK_PORT = 4010;

/**
 * E2E tests run against a production build (`next start`) wired to a local
 * mock of the Google Drive + OAuth APIs (e2e/mock-drive-server.mjs), so the
 * full upload pipeline — resumable sessions, chunking, interruption/resume
 * and server-side verification — is exercised without real credentials.
 *
 * Run: npm run test:e2e   (builds first)
 * Uses the locally installed Google Chrome by default; set PW_CHANNEL=chromium
 * after `npx playwright install chromium` to use the bundled browser instead.
 */
const channel = process.env.PW_CHANNEL ?? "chrome";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], channel: channel === "chromium" ? undefined : channel },
    },
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, channel: channel === "chromium" ? undefined : channel },
    },
  ],
  webServer: [
    {
      command: `node e2e/mock-drive-server.mjs`,
      url: `http://localhost:${MOCK_PORT}/__state`,
      reuseExistingServer: false,
      env: { MOCK_DRIVE_PORT: String(MOCK_PORT) },
    },
    {
      command: `npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: false,
      timeout: 120_000,
      env: {
        GOOGLE_CLIENT_ID: "e2e-client.apps.googleusercontent.com",
        GOOGLE_CLIENT_SECRET: "e2e-client-secret",
        GOOGLE_REFRESH_TOKEN: "mock-refresh-token",
        GOOGLE_DRIVE_ROOT_FOLDER_ID: "mockrootfolder123",
        GOOGLE_API_BASE_URL_OVERRIDE: `http://localhost:${MOCK_PORT}`,
        GOOGLE_OAUTH_TOKEN_URL_OVERRIDE: `http://localhost:${MOCK_PORT}/token`,
        APP_SECRET: "e2e-only-secret-value-that-is-at-least-32-chars",
        ADMIN_PASSWORD: "e2e-admin-password",
        WEDDING_UPLOAD_ACCESS_CODE: "SHAADI2027",
      },
    },
  ],
});
