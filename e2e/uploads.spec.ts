import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const MOCK = "http://localhost:4010";
const ORIGIN = "http://localhost:3100";

interface MockFile {
  id: string;
  name: string;
  mimeType: string;
  parents?: string[];
  size?: string;
  appProperties?: Record<string, string>;
}

async function mockState(request: APIRequestContext): Promise<MockFile[]> {
  const res = await request.get(`${MOCK}/__state`);
  return ((await res.json()) as { files: MockFile[] }).files;
}

function folderPath(files: MockFile[], id: string): string {
  const parts: string[] = [];
  let current = files.find((f) => f.id === id);
  while (current) {
    parts.unshift(current.name);
    current = current.parents?.[0] ? files.find((f) => f.id === current!.parents![0]) : undefined;
  }
  return parts.join("/");
}

/** Real JPEG bytes (a screenshot) so previews render. */
async function jpegBytes(page: Page) {
  return page.screenshot({ type: "jpeg", quality: 50 });
}

test.describe.configure({ mode: "serial" });

test.describe("Share memories → Google Drive (mock)", () => {
  test("rejects unsupported files on the client", async ({ page }) => {
    await page.goto("/share-memories");
    await page.getByTestId("any-input").setInputFiles([
      { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") },
      { name: "fake.jpg", mimeType: "application/pdf", buffer: Buffer.from("%PDF") },
    ]);
    const rejections = page.getByTestId("rejections");
    await expect(rejections).toContainText("notes.txt");
    await expect(rejections).toContainText("doesn't match its extension");
    await expect(page.getByTestId("file-item")).toHaveCount(0);
  });

  test("uploads photos and a multi-chunk video directly to Drive, organised by event", async ({ page, request }, testInfo) => {
    const guest = `Guest ${testInfo.project.name}`;
    await page.goto("/share-memories");
    await expect(page.getByTestId("simulation-banner")).toHaveCount(0);
    const jpg = await jpegBytes(page);

    await page.getByTestId("photo-input").setInputFiles([
      { name: "IMG_1001.jpg", mimeType: "image/jpeg", buffer: jpg },
      { name: "IMG_1002.jpeg", mimeType: "image/jpeg", buffer: jpg },
    ]);
    // 9 MB → two 8 MiB-chunk PUTs with a 308 in between.
    await page.getByTestId("video-input").setInputFiles([{ name: "baraat dance.mp4", mimeType: "video/mp4", buffer: Buffer.alloc(9 * 1024 * 1024, 7) }]);
    await expect(page.getByTestId("file-item")).toHaveCount(3);

    await page.getByLabel(/your name/i).fill(guest);
    await page.getByLabel(/phone number/i).fill("+91 98765 43210");
    await page.getByText("Sangeet Night", { exact: true }).click();

    // Wrong access code is refused before any upload starts.
    await page.getByLabel(/wedding access code/i).fill("wrong-code");
    await page.getByTestId("start-upload").click();
    await expect(page.getByText(/access code isn't right/i)).toBeVisible();

    await page.getByLabel(/wedding access code/i).fill("shaadi2027"); // case-insensitive
    await page.getByTestId("start-upload").click();
    await expect(page.getByTestId("upload-success")).toBeVisible({ timeout: 45_000 });
    await expect(page.getByTestId("success-count")).toHaveText("3");
    await expect(page.getByText("Your memories are now part of our story!")).toBeVisible();

    const files = await mockState(request);
    const mine = files.filter((f) => f.appProperties?.guestName === guest);
    expect(mine).toHaveLength(3);
    const byName = Object.fromEntries(mine.map((f) => [f.appProperties!.originalName, f]));
    expect(folderPath(files, byName["IMG_1001.jpg"]!.parents![0]!)).toBe("Wedding Memories/Sangeet/Photos");
    expect(folderPath(files, byName["baraat dance.mp4"]!.parents![0]!)).toBe("Wedding Memories/Sangeet/Videos");
    expect(byName["baraat dance.mp4"]!.size).toBe(String(9 * 1024 * 1024));
    expect(byName["IMG_1001.jpg"]!.appProperties).toMatchObject({ event: "sangeet", kind: "photo", guestPhone: "+91 98765 43210" });
    expect(byName["IMG_1001.jpg"]!.name).toMatch(/^\d{4}-\d{2}-\d{2}_\d{6}_Guest-\w+_IMG_1001\.jpg$/);
  });

  test("resumes an interrupted upload and still verifies it", async ({ page, request }, testInfo) => {
    const guest = `Resume ${testInfo.project.name}`;
    await page.goto("/share-memories");
    await page.getByTestId("video-input").setInputFiles([{ name: "pheras.mov", mimeType: "video/quicktime", buffer: Buffer.alloc(3 * 1024 * 1024, 3) }]);
    await page.getByLabel(/your name/i).fill(guest);
    await page.getByText("Wedding Ceremony", { exact: true }).click();
    await page.getByLabel(/wedding access code/i).fill("SHAADI2027");
    await request.post(`${MOCK}/__fail-next-puts?count=1`);
    await page.getByTestId("start-upload").click();
    await expect(page.getByTestId("upload-success")).toBeVisible({ timeout: 45_000 });
    const files = await mockState(request);
    const uploaded = files.find((f) => f.appProperties?.guestName === guest);
    expect(uploaded?.size).toBe(String(3 * 1024 * 1024));
    expect(folderPath(files, uploaded!.parents![0]!)).toBe("Wedding Memories/Wedding/Videos");
  });

  test("warns about re-uploading the same file from this device", async ({ page }) => {
    await page.goto("/share-memories");
    const jpg = await jpegBytes(page);
    const file = { name: "same.jpg", mimeType: "image/jpeg", buffer: jpg };
    await page.getByLabel(/your name/i).fill("Dup Tester");
    await page.getByText("Haldi Ceremony", { exact: true }).click();
    await page.getByLabel(/wedding access code/i).fill("SHAADI2027");
    await page.getByTestId("photo-input").setInputFiles([file]);
    await page.getByTestId("start-upload").click();
    await expect(page.getByTestId("upload-success")).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /upload more memories/i }).click();
    await page.getByTestId("photo-input").setInputFiles([file]);
    await expect(page.getByTestId("file-item")).toHaveAttribute("data-status", "duplicate");
    await expect(page.getByText(/already shared this file/i)).toBeVisible();
  });
});

test.describe("Upload API security", () => {
  const body = {
    guestName: "API Tester",
    event: "wedding",
    accessCode: "SHAADI2027",
    file: { name: "a.jpg", size: 1000, type: "image/jpeg" },
  };

  test("rejects cross-site requests", async ({ request }) => {
    const res = await request.post("/api/upload/session", { data: body, headers: { Origin: "https://evil.example" } });
    expect(res.status()).toBe(403);
  });

  test("requires the access code", async ({ request }) => {
    const res = await request.post("/api/upload/session", { data: { ...body, accessCode: "nope" }, headers: { Origin: ORIGIN } });
    expect(res.status()).toBe(401);
  });

  test("validates type and size on the server", async ({ request }) => {
    const exe = await request.post("/api/upload/session", {
      data: { ...body, file: { name: "virus.exe", size: 10, type: "application/octet-stream" } },
      headers: { Origin: ORIGIN },
    });
    expect(exe.status()).toBe(422);
    const huge = await request.post("/api/upload/session", {
      data: { ...body, file: { name: "huge.jpg", size: 500 * 1024 * 1024, type: "image/jpeg" } },
      headers: { Origin: ORIGIN },
    });
    expect(huge.status()).toBe(422);
  });

  test("never reports success for a forged or unfinished upload", async ({ request }) => {
    const forged = await request.post("/api/upload/complete", { data: { uploadToken: "forged.token-value" }, headers: { Origin: ORIGIN } });
    expect(forged.status()).toBe(401);
    const session = await request.post("/api/upload/session", { data: body, headers: { Origin: ORIGIN } });
    expect(session.status()).toBe(200);
    const { uploadToken, sessionUri } = (await session.json()) as { uploadToken: string; sessionUri: string };
    expect(sessionUri).toContain("/upload-session/");
    const unfinished = await request.post("/api/upload/complete", { data: { uploadToken }, headers: { Origin: ORIGIN } });
    expect(unfinished.status()).toBe(404);
  });
});

test.describe("Admin", () => {
  test("is protected and lists uploads after login", async ({ page }, testInfo) => {
    await page.goto("/admin/memories");
    await expect(page.getByTestId("admin-login")).toBeVisible();
    await expect(page.getByTestId("admin-dashboard")).toHaveCount(0);

    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Incorrect password.")).toBeVisible();

    await page.getByLabel("Password").fill("e2e-admin-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    const dashboard = page.getByTestId("admin-dashboard");
    await expect(dashboard).toBeVisible();

    const guest = `Guest ${testInfo.project.name}`;
    await page.getByPlaceholder(/search guest/i).fill(guest);
    await expect(page.getByTestId("admin-records").locator("li")).toHaveCount(3);
    await page.getByLabel("Filter by type").selectOption("video");
    await expect(page.getByTestId("admin-records").locator("li")).toHaveCount(1);
    await expect(page.getByTestId("admin-records")).toContainText("baraat dance.mp4");
    await expect(page.getByRole("link", { name: /open/i }).first()).toHaveAttribute("href", /drive\.google\.com/);

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByTestId("admin-login")).toBeVisible();
  });

  test("admin data endpoints refuse unauthenticated access", async ({ request }) => {
    const res = await request.get("/admin/memories");
    expect(await res.text()).not.toContain("baraat dance.mp4");
  });
});
