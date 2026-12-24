// Live open/closed sign. Reads the hours the CMS edits and checks them against
// the time in Springfield, PA, whatever time zone the visitor is in.
(() => {
  const source = document.getElementById("store-hours");
  const sign = document.querySelector("[data-open-status]");
  if (!source || !sign) return;
  const { hours = [], holidays = [] } = JSON.parse(source.textContent);
  const text = sign.querySelector("[data-open-text]");

  const minutes = (value) => {
    const [hour, minute] = value.split(":").map(Number);
    return hour * 60 + minute;
  };
  const clock = (value) => {
    const [hour, minute] = value.split(":").map(Number);
    return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, "0")}` : ""} ${hour < 12 ? "AM" : "PM"}`;
  };

  function update() {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "long", year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(new Date()).map((part) => [part.type, part.value])
    );
    const today = hours.findIndex((entry) => entry.day === parts.weekday);
    if (today < 0) return;
    const now = Number(parts.hour) * 60 + Number(parts.minute);
    const holiday = (holidays || []).find((entry) => entry.date === `${parts.year}-${parts.month}-${parts.day}`);

    document.querySelectorAll("[data-day]").forEach((row) => {
      const isToday = row.dataset.day === parts.weekday;
      row.classList.toggle("is-today", isToday);
      const heading = row.querySelector("th");
      heading.querySelector(".visually-hidden")?.remove();
      if (isToday) {
        const label = document.createElement("span");
        label.className = "visually-hidden";
        label.textContent = " (today)";
        heading.append(label);
      }
    });

    let state = "closed";
    let message = "Closed now";
    const { open, close } = hours[today];
    if (holiday) {
      state = "holiday";
      message = holiday.message;
    } else if (open && close && now >= minutes(open) && now < minutes(close)) {
      state = "open";
      message = `Open now until ${clock(close)}`;
    } else {
      for (let ahead = 0; ahead < 7; ahead += 1) {
        const entry = hours[(today + ahead) % hours.length];
        if (!entry.open || !entry.close || (ahead === 0 && now >= minutes(entry.open))) continue;
        const day = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : entry.day;
        message = `Closed now. Opens ${day} at ${clock(entry.open)}`;
        break;
      }
    }
    sign.dataset.state = state;
    text.textContent = message;
  }

  update();
  setInterval(update, 60000);
})();
