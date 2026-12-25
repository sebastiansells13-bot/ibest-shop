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

  // Runs every minute, so it changes the page only when something is different.
  // Rewriting the same words could interrupt a screen reader.
  const setText = (node, value) => {
    if (node.textContent !== value) node.textContent = value;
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

    // The next seven days, today first. A holiday with times replaces that day's
    // hours; one without times shows only its message.
    const week = hours.map((_, ahead) => {
      const date = new Date(Date.UTC(parts.year, parts.month - 1, Number(parts.day) + ahead)).toISOString().slice(0, 10);
      const usual = hours[(today + ahead) % hours.length];
      const holiday = (holidays || []).find((entry) => entry.date === date);
      const { open, close } = holiday || usual;
      return { day: usual.day, holiday, open, close };
    });

    for (const { day, holiday, open, close } of week) {
      const cell = document.querySelector(`[data-day="${day}"] td`);
      if (!cell) continue;
      cell.dataset.usual ??= cell.textContent;
      const times = open && close ? `${clock(open)} to ${clock(close)}` : "";
      setText(cell, holiday ? [holiday.message, times].filter(Boolean).join(": ") : cell.dataset.usual);
    }

    document.querySelectorAll("[data-day]").forEach((row) => {
      const isToday = row.dataset.day === parts.weekday;
      row.classList.toggle("is-today", isToday);
      const heading = row.querySelector("th");
      const existing = heading.querySelector(".visually-hidden");
      if (!isToday) existing?.remove();
      else if (!existing) {
        const label = document.createElement("span");
        label.className = "visually-hidden";
        label.textContent = " (today)";
        heading.append(label);
      }
    });

    let state = "closed";
    let message = "Closed now";
    const { holiday, open, close } = week[0];
    if (holiday && !(open && close)) {
      state = "holiday";
      message = holiday.message;
    } else if (open && close && now >= minutes(open) && now < minutes(close)) {
      state = "open";
      message = `Open now until ${clock(close)}`;
    } else {
      const ahead = week.findIndex((entry, index) => entry.open && entry.close && (index > 0 || now < minutes(entry.open)));
      if (ahead >= 0) {
        const day = ahead === 0 ? "today" : ahead === 1 ? "tomorrow" : week[ahead].day;
        message = `Closed now. Opens ${day} at ${clock(week[ahead].open)}`;
      }
    }
    if (sign.dataset.state !== state) sign.dataset.state = state;
    setText(text, message);
  }

  update();
  setInterval(update, 60000);
})();
