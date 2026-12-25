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
