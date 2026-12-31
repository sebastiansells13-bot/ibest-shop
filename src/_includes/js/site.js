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

// Just In photo pop-ups. <dialog> handles Escape, focus and the dark backdrop.
(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const loadScript = (src) => new Promise((resolve, reject) => {
    if (window.DustWaveShareBar) return resolve();
    const script = Object.assign(document.createElement("script"), { src, onload: resolve });
    script.onerror = () => { script.remove(); reject(new Error(src)); };
    document.head.append(script);
  });

  document.querySelectorAll("dialog.photos").forEach((dialog) => {
    const strip = dialog.querySelector(".photos__strip");
    const count = dialog.querySelector("[data-photos-count]");
    const photos = [...strip.querySelectorAll("img")];
    const current = () => Math.round(strip.scrollLeft / (strip.clientWidth || 1));

    const step = (by) => {
      const next = (current() + by + photos.length) % photos.length;
      // Going from the last photo to the first jumps instead of rewinding past them all.
      const jump = calm.matches || Math.abs(next - current()) > 1;
      strip.scrollTo({ left: next * strip.clientWidth, behavior: jump ? "instant" : "smooth" });
    };

    const opener = document.querySelector(`[data-photos-open="${dialog.id}"]`);
    const open = () => {
      photos.forEach((photo) => { photo.loading = "eager"; });
      dialog.showModal();
      strip.scrollTo({ left: 0, behavior: "instant" });
    };
    opener.addEventListener("click", open);

    // A shared link ends in the item's id and opens its pop-up. The item gets focus
    // first, so closing the pop-up leaves the visitor there.
    const openShared = () => {
      if (location.hash !== `#${dialog.id}` || dialog.open) return;
      opener.focus();
      open();
    };
    openShared();
    addEventListener("hashchange", openShared);
    dialog.addEventListener("close", () => {
      if (location.hash === `#${dialog.id}`) history.replaceState(null, "", location.pathname + location.search);
    });

    // The phone's share menu, or a copied link where the browser has none.
    const share = dialog.querySelector("[data-share]");
    share.addEventListener("click", async () => {
      const url = share.dataset.share;
      try {
        if (navigator.share) {
          await navigator.share({ title: dialog.querySelector("h2").textContent, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        share.textContent = "Link copied";
        setTimeout(() => { share.textContent = "Share"; }, 3000);
      } catch (error) {
        if (error.name !== "AbortError") prompt("Copy this link:", url);
      }
    });

    // Draws a Story or Post image of the item to post on Instagram. The script
    // (js/vendor/) loads on the first tap, so visitors who don't use it never get it.
    const image = dialog.querySelector("[data-share-image]");
    image.addEventListener("click", async () => {
      image.disabled = true;
      try {
        await loadScript(image.dataset.shareImage);
      } catch {
        image.textContent = "Couldn't load, try again";
        return;
      } finally {
        image.disabled = false;
      }
      const price = image.closest("p").querySelector("span");
      const title = [dialog.querySelector("h2").textContent, price?.textContent].filter(Boolean).join(", ");
      const host = dialog.querySelector("[data-share-image-host]");
      window.DustWaveShareBar.imageButton(host, { title, url: share.dataset.share }, {
        brand: image.dataset.brand,
        background: "#171a3c",
        ink: "#ffffff",
        accent: "#e6e837",
        src: photos[0].currentSrc || photos[0].src,
      }).click();
      // Their visible words already say the same thing.
      host.querySelectorAll(".dw-share-formats button").forEach((format) => format.removeAttribute("aria-label"));
      // The image maker hands focus back to its own button, which isn't on the page.
      host.querySelector("dialog").addEventListener("close", () => image.focus());
    });

    dialog.querySelector("[data-photos-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close(); // the backdrop
    });
    dialog.querySelectorAll("[data-photos-step]").forEach((button) => {
      button.addEventListener("click", () => step(Number(button.dataset.photosStep)));
    });
    dialog.addEventListener("keydown", (event) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!by) return;
      event.preventDefault();
      step(by);
    });
    strip.addEventListener("scroll", () => {
      const text = `${current() + 1} of ${photos.length}`;
      if (count && count.textContent !== text) count.textContent = text;
    }, { passive: true });
  });
})();
