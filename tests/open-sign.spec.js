// The open/closed sign must follow Springfield time, not the visitor's.
import { test, expect } from "@playwright/test";
const PREFIX = `/${(process.env.ELEVENTY_PATH_PREFIX || "/").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");

test.use({ timezoneId: "Asia/Tokyo" });

for (const [name, time, state, text] of [
  ["open in the evening", "2027-03-03T21:59:00-05:00", "open", "Open now until 10 PM"],
  ["closed at closing time", "2027-03-03T22:00:00-05:00", "closed", "Closed now. Opens tomorrow at 9 AM"],
  ["closed before opening", "2027-03-03T08:00:00-05:00", "closed", "Closed now. Opens today at 9 AM"],
  ["open on Sunday in daylight time", "2027-07-04T09:00:00-04:00", "open", "Open now until 10 PM"],
]) {
  test(`open sign: ${name}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(time));
    await page.goto(PREFIX);
    await expect(page.locator("[data-open-status]")).toHaveAttribute("data-state", state);
    await expect(page.locator("[data-open-text]")).toHaveText(text);
  });
}
