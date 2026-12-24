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

// The store data is replaced, so these keep passing when the CMS holidays change.
const holidays = [
  { date: "2026-12-25", message: "Christmas", open: "15:00", close: "22:00" },
  { date: "2027-11-25", message: "Closed for Thanksgiving" },
];
for (const [name, time, state, text, day, row] of [
  ["night before special hours", "2026-12-24T22:30:00-05:00", "closed", "Closed now. Opens tomorrow at 3 PM", "Friday", "Christmas: 3 PM to 10 PM"],
  ["before special hours", "2026-12-25T10:00:00-05:00", "closed", "Closed now. Opens today at 3 PM", "Friday", "Christmas: 3 PM to 10 PM"],
  ["during special hours", "2026-12-25T15:00:00-05:00", "open", "Open now until 10 PM", "Friday", "Christmas: 3 PM to 10 PM"],
  ["day after special hours", "2026-12-26T08:00:00-05:00", "closed", "Closed now. Opens today at 9 AM", "Friday", "9 AM to 10 PM"],
  ["night before a closed holiday", "2027-11-24T22:30:00-05:00", "closed", "Closed now. Opens Friday at 9 AM", "Thursday", "Closed for Thanksgiving"],
  ["on a closed holiday", "2027-11-25T12:00:00-05:00", "holiday", "Closed for Thanksgiving", "Thursday", "Closed for Thanksgiving"],
]) {
  test(`open sign: ${name}`, async ({ page }) => {
    await page.route(`**${PREFIX}`, async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        /(id="store-hours">)(.*?)(<\/script>)/s,
        (_, start, json, end) => start + JSON.stringify({ ...JSON.parse(json), holidays }) + end
      );
      await route.fulfill({ response, body });
    });
    await page.clock.setFixedTime(new Date(time));
    await page.goto(PREFIX);
    await expect(page.locator("[data-open-status]")).toHaveAttribute("data-state", state);
    await expect(page.locator("[data-open-text]")).toHaveText(text);
    await expect(page.locator(`[data-day="${day}"] td`)).toHaveText(row);
  });
}
