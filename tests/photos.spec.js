// The Just In pop-up: opens from an item, shows all its photos, and closes.
import { readFileSync } from "node:fs";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const PREFIX = `/${(process.env.ELEVENTY_PATH_PREFIX || "/").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");

// The CMS can empty the list or remove extra photos, so test an item that has some.
const items = JSON.parse(readFileSync("src/_data/arrivals.json", "utf8"))
  .list.filter((item) => !item.sold).reverse().slice(0, 8);
const index = items.findIndex((item) => item.photos?.length);

for (const [name, width] of [["phone", 390], ["desktop", 1440]]) {
  test(`Just In photos on a ${name}`, async ({ page }) => {
    test.skip(index < 0, "no Just In item has extra photos");
    const total = items[index].photos.length + 1;
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${PREFIX}shop/`);
    const opener = page.locator(".arrivals button").nth(index);
    const dialog = page.locator("dialog.photos").nth(index);
    const count = dialog.locator("[data-photos-count]");

    await page.locator(".arrivals > li").nth(index).locator("img").click({ force: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("img")).toHaveCount(total);
    await expect.poll(() => dialog.locator("img").evaluateAll((all) => all.every((img) => img.complete && img.naturalWidth > 0))).toBe(true);

    // The photo must leave room for the bar below it.
    const photo = await dialog.locator(".photos__strip").boundingBox();
    const bar = await dialog.locator(".photos__foot").boundingBox();
    expect(photo.height).toBeGreaterThan(200);
    expect(bar.y).toBeGreaterThanOrEqual(photo.y + photo.height - 1);
    expect(bar.y + bar.height).toBeLessThanOrEqual(800);

    await dialog.getByRole("button", { name: "Next" }).click();
    await expect(count).toHaveText(`2 of ${total}`);
    await page.keyboard.press("ArrowLeft");
    await expect(count).toHaveText(`1 of ${total}`);
    await dialog.getByRole("button", { name: "Previous" }).click();
    await expect(count).toHaveText(`${total} of ${total}`);

    const { violations } = await new AxeBuilder({ page }).include("dialog[open]")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(count).toHaveText(`1 of ${total}`);
    await page.mouse.click(3, 3);
    await expect(dialog).toBeHidden();
  });
}

test("category pages list their items with a way to call and text", async ({ page }) => {
  const categories = JSON.parse(readFileSync("src/_data/categories.json", "utf8")).list.filter((c) => c.slug && c.page?.heading);
  const all = JSON.parse(readFileSync("src/_data/arrivals.json", "utf8")).list.filter((item) => !item.sold).reverse();
  for (const { slug, page: { heading } } of categories) {
    const expected = all.filter((item) => item.category === slug).slice(0, 8);
    await page.goto(`${PREFIX}shop/${slug}/`);
    await expect(page.locator("h1")).toHaveText(heading);
    await expect(page.locator(".arrivals button")).toHaveText(expected.map((item) => item.title));
    if (!expected.length) continue;
    await page.locator(".arrivals button").first().click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog.locator('a[href^="tel:+1"]')).toBeVisible();
    for (const link of await dialog.locator('a[href^="sms:"]').all()) {
      expect(decodeURIComponent(await link.getAttribute("href"))).toContain(expected[0].title);
    }
  }
});

test("a shared link opens the item it was copied from", async ({ page }) => {
  test.skip(!items.length, "nothing is for sale");
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", { value: undefined });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (text) => { window.copied = text; } } });
  });
  await page.goto(`${PREFIX}shop/`);
  await page.locator(".arrivals button").first().click();
  const dialog = page.locator("dialog[open]");
  await dialog.getByRole("button", { name: "Share" }).click();
  await expect(dialog.getByRole("button", { name: "Link copied" })).toBeVisible();

  const { pathname, hash } = new URL(await page.evaluate(() => window.copied));
  await page.goto("about:blank");
  await page.goto(pathname + hash);
  await expect(dialog.locator("h2")).toHaveText(items[0].title);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.locator(".arrivals button:focus")).toHaveText(items[0].title);
  await expect.poll(() => new URL(page.url()).hash).toBe("");
});

for (const [name, width] of [["phone", 390], ["desktop", 1440]]) {
  test(`an item's Instagram image downloads on a ${name}`, async ({ page }) => {
    test.skip(!items.length, "nothing is for sale");
    const errors = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    const scripts = [];
    page.on("request", (request) => /share-image/.test(request.url()) && scripts.push(request.url()));
    await page.setViewportSize({ width, height: 800 });
    await page.goto(`${PREFIX}shop/`);
    await page.locator(".arrivals button").first().click();
    expect(scripts).toEqual([]); // only visitors who tap the button download it

    const button = page.locator("dialog.photos[open]").getByRole("button", { name: "Get image" });
    await button.click();
    const maker = page.locator("dialog.dw-share-art");
    await expect(maker.locator("[data-save]")).toBeEnabled();
    const { violations } = await new AxeBuilder({ page }).include("dialog.dw-share-art")
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => v.id)).toEqual([]);

    const download = page.waitForEvent("download");
    await maker.locator("[data-save]").click();
    expect((await download).suggestedFilename()).toBe("story.jpg");
    await page.keyboard.press("Escape");
    await expect(maker).toHaveCount(0);
    await expect(button).toBeFocused();
    await expect(page.locator("dialog.photos[open]")).toBeVisible();
    expect(errors).toEqual([]);
  });
}
