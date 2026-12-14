import { expect, test, type Page } from "@playwright/test";

async function openInvitation(page: Page) {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open Wedding Invitation" });
  await expect(open).toBeVisible();
  await open.click();
  await expect(page.getByRole("dialog", { name: /neha/i })).toBeHidden({ timeout: 10_000 });
  await expect(page.locator("#hero-title")).toBeVisible();
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test.describe("Welcome experience", () => {
  test("shows the Ganesha welcome and opens the envelope into the site", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: "Lord Ganesha" }).first()).toBeVisible();
    await expect(page.getByText("With the blessings of Lord Ganesha").first()).toBeVisible();
    await openInvitation(page);
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    // Music starts only after interaction; the toggle appears once the invitation is open.
    await expect(page.getByRole("button", { name: /background music/i })).toBeVisible();
  });

  test("returning visitors in the same session skip the intro", async ({ page }) => {
    await openInvitation(page);
    await page.reload();
    await expect(page.locator("#hero-title")).toBeVisible();
    await expect(page.locator("[data-welcome-screen]")).toBeHidden();
  });
});

test.describe("Homepage sections", () => {
  test.beforeEach(async ({ page }) => openInvitation(page));

  test("countdown is live", async ({ page }) => {
    const timer = page.getByRole("timer", { name: /time until the wedding/i });
    await expect(timer).not.toContainText("--");
    const first = await timer.textContent();
    await page.waitForTimeout(1500);
    expect(await timer.textContent()).not.toBe(first);
  });

  test("celebrations render with directions and calendar links", async ({ page }) => {
    for (const id of ["haldi", "mehndi", "sangeet", "wedding"]) {
      const card = page.locator(`#event-${id}`);
      await expect(card).toBeAttached();
      await expect(card.getByRole("link", { name: /directions/i })).toHaveAttribute("href", /google\.com\/maps/);
      await expect(card.getByRole("link", { name: /add to calendar/i })).toHaveAttribute("href", /calendar\.google\.com/);
    }
    await expect(page.locator("#event-engagement")).toContainText("Celebrated");
    await expect(page.locator("#event-reception")).toContainText("Date to be announced");
    await expect(page.locator("#event-reception").getByRole("link", { name: /add to calendar/i })).toHaveCount(0);
  });

  test("gallery lightbox navigates and closes", async ({ page }) => {
    await page.locator("#gallery").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /view larger: where it all began/i }).click();
    const dialog = page.getByRole("dialog", { name: /photo 1 of 8/i });
    await expect(dialog).toBeVisible();
    await page.getByRole("button", { name: "Next photo" }).click();
    await expect(page.getByRole("dialog", { name: /photo 2 of 8/i })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("dialog", { name: /photo 1 of 8/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /photo \d of 8/i })).toBeHidden();
  });

  test("WhatsApp greeting validates and opens a prefilled wa.me link", async ({ page }) => {
    const section = page.locator("#whatsapp-wishes");
    await section.scrollIntoViewIfNeeded();
    await section.getByRole("button", { name: "Send on WhatsApp" }).click();
    await expect(section.getByText(/please enter your name/i)).toBeVisible();

    await section.getByLabel(/your name/i).fill("Priya Malhotra");
    await section.getByLabel(/relationship/i).fill("Bride's college friend");
    await section.getByRole("button", { name: "Blessings" }).click();
    await expect(section.getByText(/Priya Malhotra \(Bride's college friend\) sends you lots of love/)).toBeVisible();

    await page.evaluate(() => {
      (window as unknown as { __opened: string[] }).__opened = [];
      window.open = ((url: string) => {
        (window as unknown as { __opened: string[] }).__opened.push(url);
        return {} as Window;
      }) as typeof window.open;
    });
    await section.getByRole("button", { name: "Send on WhatsApp" }).click();
    const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    expect(opened).toHaveLength(1);
    const url = new URL(opened[0]!);
    expect(url.origin).toBe("https://wa.me");
    expect(url.pathname).toBe("/910000000000");
    const text = url.searchParams.get("text") ?? "";
    expect(text).toContain("Dear Neha & Rohit");
    expect(text).toContain("Priya Malhotra (Bride's college friend) sends you lots of love and wishes!");
    expect(text).toContain("May your journey together");
    await expect(section.getByRole("status")).toContainText(/tap Send in WhatsApp/i);
  });

  test("share invitation uses wa.me with the public URL", async ({ page }) => {
    await page.evaluate(() => {
      (window as unknown as { __opened: string[] }).__opened = [];
      window.open = ((url: string) => {
        (window as unknown as { __opened: string[] }).__opened.push(url);
        return {} as Window;
      }) as typeof window.open;
    });
    await page.locator("#invitation").getByRole("button", { name: "Share Wedding Invitation" }).click();
    const [opened] = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);
    const url = new URL(opened!);
    expect(url.href.startsWith("https://wa.me/?text=")).toBe(true);
    expect(url.searchParams.get("text")).toContain("http://localhost:3100");
  });

  test("guestbook saves wishes permanently and shows them after reload", async ({ page }, testInfo) => {
    const message = `Wishing you both endless happiness! (${testInfo.project.name})`;
    const wishes = page.locator("#wishes");
    await wishes.scrollIntoViewIfNeeded();
    await expect(wishes.getByTestId("guestbook-mode")).toContainText(/shared with the couple/i);
    await wishes.getByLabel(/your name/i).fill("Rahul Verma");
    await wishes.getByLabel(/your message/i).fill(message);
    await wishes.getByRole("button", { name: /leave your wish/i }).click();
    await expect(wishes.getByText("Thank you, Rahul!")).toBeVisible();
    await expect(wishes.getByRole("list", { name: "Guest wishes" })).toContainText(message);
    // Stored on the server (mock Drive), so a fresh page load shows it too.
    await page.reload();
    await expect(page.locator("#wishes").getByRole("list", { name: "Guest wishes" })).toContainText(message, { timeout: 15_000 });
  });

  test("RSVP is saved and pre-filled from a personalised invite link", async ({ page }) => {
    await page.goto("/?guest=Kapoor%20Family");
    const rsvp = page.getByTestId("rsvp-form");
    await rsvp.scrollIntoViewIfNeeded();
    await expect(rsvp.getByLabel(/your name/i)).toHaveValue("Kapoor Family");
    await rsvp.getByText("Joyfully accepts").click();
    await rsvp.getByLabel(/number of guests/i).selectOption("3");
    await rsvp.getByRole("button", { name: "Send RSVP" }).click();
    await expect(page.getByTestId("rsvp-success")).toBeVisible({ timeout: 15_000 });
  });

  test("print mode isolates the formal invitation card", async ({ page }) => {
    await page.emulateMedia({ media: "print" });
    const visibility = await page.evaluate(() => ({
      card: getComputedStyle(document.getElementById("formal-invitation-card")!).visibility,
      hero: getComputedStyle(document.getElementById("hero-title")!).visibility,
    }));
    expect(visibility).toEqual({ card: "visible", hero: "hidden" });
  });

  test("navigation reaches every section and the upload page", async ({ page, isMobile }) => {
    if (isMobile) {
      await page.getByRole("button", { name: "Open menu" }).click();
      await page.getByRole("dialog", { name: "Site menu" }).getByRole("link", { name: "Venue" }).click();
    } else {
      await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Venue" }).click();
    }
    await expect(page.locator("#venue")).toBeInViewport();
    await expect(page.getByRole("link", { name: /get directions/i })).toHaveAttribute("href", /google\.com\/maps/);
    await expectNoHorizontalOverflow(page);

    await page.getByRole("link", { name: "Upload Photos & Videos" }).click();
    await expect(page).toHaveURL(/\/share-memories$/);
    await expect(page.getByRole("heading", { level: 1, name: "Every Picture Tells a Story" })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });
});

test("SEO metadata and Open Graph image are present", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Neha & Rohit/);
  const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  expect(og).toBeTruthy();
  const res = await request.get(new URL(og!).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
  expect(await page.locator("h1").count()).toBe(1);
});

test("unknown routes show the themed 404", async ({ page }) => {
  const res = await page.goto("/this-does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: /wandered off/i })).toBeVisible();
});
