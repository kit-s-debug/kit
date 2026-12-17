/* Taj Mahal, Haverfordwest: motion and interactions.
   Uses Motion (motion.dev, the vanilla build of Framer Motion) when it has
   loaded; everything still works, without animation, if it hasn't. */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const M = window.Motion || null;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || !M;
  if (reduced) root.classList.add("reduced");
  const ease = [0.16, 1, 0.3, 1];

  /* ------------------------------------------------------------ hours */
  // 0 = Sunday. null = closed. Times in minutes after midnight, UK time.
  // From Restaurantji (June 2026). Confirm with the restaurant.
  const HOURS = { 0: [1020, 1350], 1: [1020, 1350], 2: null, 3: [1020, 1350], 4: [1020, 1350], 5: [1020, 1350], 6: [1020, 1350] };
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = (m) => {
    const h = Math.floor(m / 60), mm = m % 60, h12 = ((h + 11) % 12) + 1;
    return h12 + (mm ? ":" + String(mm).padStart(2, "0") : "") + (h < 12 ? "am" : "pm");
  };
  function ukNow() {
    try {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
      const get = (t) => parts.find((p) => p.type === t).value;
      const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
      return { day, mins: +get("hour") * 60 + +get("minute") };
    } catch (e) {
      const d = new Date();
      return { day: d.getDay(), mins: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function status() {
    const { day, mins } = ukNow();
    const today = HOURS[day];
    if (today && mins >= today[0] && mins < today[1]) return { open: true, text: `Open now · until ${fmt(today[1])}` };
    if (today && mins < today[0]) return { open: false, text: `Opens today at ${fmt(today[0])}` };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (HOURS[d]) return { open: false, text: `Closed now · opens ${i === 1 ? "tomorrow" : DAYS[d]} at ${fmt(HOURS[d][0])}` };
    }
    return { open: false, text: "Call for opening times" };
  }
  function paintStatus() {
    const s = status();
    $$("[data-open-status]").forEach((el) => (el.textContent = s.text));
    $$("[data-open-dot]").forEach((el) => (el.dataset.open = s.open));
    const { day } = ukNow();
    $$("[data-hours] tr").forEach((tr) => {
      tr.classList.toggle("is-today", +tr.dataset.day === day);
      if (HOURS[+tr.dataset.day] === null) tr.dataset.closed = "";
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* -------------------------------------------------------- split text */
  // Wrap each <br>-separated line of a heading so it can rise into view.
  $$("[data-split]").forEach((el) => {
    const lines = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = lines.map((l) => `<span class="split-line"><span>${l.trim()}</span></span>`).join("");
  });

  /* ------------------------------------------------------- hero petals */
  const petals = $(".hero__orb-petals");
  if (petals) {
    let d = "";
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, r1 = 120, r2 = 172;
      const x1 = 200 + Math.cos(a) * r1, y1 = 200 + Math.sin(a) * r1;
      const x2 = 200 + Math.cos(a) * r2, y2 = 200 + Math.sin(a) * r2;
      const cx = 200 + Math.cos(a + 0.13) * 150, cy = 200 + Math.sin(a + 0.13) * 150;
      const cx2 = 200 + Math.cos(a - 0.13) * 150, cy2 = 200 + Math.sin(a - 0.13) * 150;
      d += `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}Q${cx2.toFixed(1)} ${cy2.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
    }
    petals.innerHTML = `<path d="${d}"/>`;
  }

  /* ------------------------------------------------------- intro + hero */
  function heroIn(delay = 0) {
    const img = $(".hero__media img");
    if (reduced) return;
    M.animate(img, { opacity: [0, 1], scale: [1.14, 1] }, { duration: 2.8, delay, ease: [0.22, 1, 0.36, 1] });
    M.animate($$("[data-hero]"), { opacity: [0, 1], y: [24, 0] }, { duration: 1.1, delay: M.stagger(0.11, { startDelay: delay + 0.35 }), ease });
    M.animate(".hero__orb", { opacity: [0, 0.17], scale: [0.9, 1] }, { duration: 2.4, delay: delay + 0.2, ease });
    M.animate(".hero__orb", { rotate: 360 }, { duration: 240, repeat: Infinity, ease: "linear" });
  }

  function intro() {
    let seen = root.classList.contains("intro-seen");
    if (reduced || seen) { root.classList.add("intro-done"); heroIn(0); return; }
    try { sessionStorage.setItem("tm-intro", "1"); } catch (e) {}
    // Inline the symbol so each stroke can be drawn
    const sym = $("#mark-arch");
    const mark = $(".intro__mark");
    mark.innerHTML = sym.innerHTML;
    $$(".draw", mark).forEach((p) => p.setAttribute("pathLength", "1"));
    const draws = $$(".draw", mark);
    M.animate(draws, { strokeDashoffset: [1, 0] }, { duration: 1.1, delay: M.stagger(0.07), ease: [0.65, 0, 0.35, 1] });
    M.animate(".intro__word", { opacity: [0, 1], letterSpacing: ["0.8em", "0.5em"] }, { duration: 1, delay: 0.5, ease });
    const out = 1.75;
    M.animate(".intro__inner", { opacity: 0, y: -12 }, { duration: 0.5, delay: out, ease });
    M.animate(".intro__panel--l", { x: "-101%" }, { duration: 1.1, delay: out + 0.2, ease: [0.76, 0, 0.24, 1] });
    M.animate(".intro__panel--r", { x: "101%" }, { duration: 1.1, delay: out + 0.2, ease: [0.76, 0, 0.24, 1] })
      .then(() => root.classList.add("intro-done"));
    heroIn(out + 0.25);
  }
  intro();

  /* -------------------------------------------------------------- nav */
  const nav = $(".nav");
  const onScroll = () => { nav.dataset.state = window.scrollY > 40 ? "scrolled" : "top"; };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Active section + gliding underline
  const links = $$(".nav__links a[data-nav]");
  const ink = $(".nav__ink");
  function moveInk(a) {
    if (!ink) return;
    if (!a) { ink.style.opacity = 0; return; }
    const box = a.getBoundingClientRect(), pbox = a.parentElement.getBoundingClientRect();
    ink.style.opacity = 1;
    ink.style.width = box.width + "px";
    ink.style.transform = `translateX(${box.left - pbox.left}px)`;
  }
  const sections = links.map((a) => document.getElementById(a.dataset.nav)).filter(Boolean);
  const seen = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    let best = null, bestR = 0;
    seen.forEach((r, id) => { if (r > bestR) { bestR = r; best = id; } });
    links.forEach((a) => a.setAttribute("aria-current", a.dataset.nav === best ? "true" : "false"));
    moveInk(links.find((a) => a.dataset.nav === best && best !== "top"));
  }, { threshold: [0, 0.15, 0.3, 0.5], rootMargin: "-30% 0px -40% 0px" });
  sections.forEach((s) => io.observe(s));
  window.addEventListener("resize", () => moveInk(links.find((a) => a.getAttribute("aria-current") === "true" && a.dataset.nav !== "top")));

  // Mobile drawer
  const toggle = $(".nav__toggle"), drawer = $("#drawer");
  function setDrawer(open) {
    toggle.setAttribute("aria-expanded", open);
    $(".sr-only", toggle).textContent = open ? "Close menu" : "Open menu";
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      drawer.hidden = false;
      nav.dataset.state = "scrolled";
      if (!reduced) {
        M.animate(drawer, { opacity: [0, 1], clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] }, { duration: 0.7, ease: [0.76, 0, 0.24, 1] });
        M.animate($$(".drawer__links a, .drawer__foot > *", drawer), { opacity: [0, 1], y: [30, 0] }, { duration: 0.8, delay: M.stagger(0.06, { startDelay: 0.25 }), ease });
      }
      $(".drawer__links a", drawer).focus({ preventScroll: true });
    } else {
      const done = () => { drawer.hidden = true; onScroll(); };
      if (reduced || drawer.hidden) return done();
      M.animate(drawer, { opacity: [1, 0] }, { duration: 0.35, ease }).then(done);
    }
  }
  toggle.addEventListener("click", () => setDrawer(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", drawer).forEach((a) => a.addEventListener("click", () => setDrawer(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setDrawer(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 981px)").addEventListener("change", (e) => { if (e.matches) setDrawer(false); });

  /* --------------------------------------------------- scroll reveals */
  if (!reduced) {
    const { animate, inView, stagger, scroll } = M;

    // Text and blocks rise in; siblings in one parent stagger together
    const groups = new Map();
    $$("[data-reveal]").forEach((el) => {
      const p = el.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(el);
    });
    groups.forEach((els, parent) => {
      inView(parent, () => {
        animate(els, { opacity: [0, 1], y: [28, 0] }, { duration: 1.1, delay: stagger(0.09), ease });
        els.forEach((el) => el.classList.add("is-in"));
      }, { margin: "0px 0px -12% 0px" });
    });

    // Headings: each line slides up from behind a mask
    $$("[data-split]").forEach((el) => {
      inView(el, () => {
        animate($$(".split-line > span", el), { y: ["105%", "0%"] }, { duration: 1.2, delay: stagger(0.1), ease });
      }, { margin: "0px 0px -10% 0px" });
    });

    // Cards: staggered by their list
    const cardLists = new Set($$("[data-card]").map((c) => c.parentElement));
    cardLists.forEach((list) => {
      const cards = $$(":scope > [data-card]", list);
      inView(list, () => {
        animate(cards, { opacity: [0, 1], y: [40, 0] }, { duration: 1.1, delay: stagger(0.1), ease });
      }, { margin: "0px 0px -10% 0px" });
    });

    // Images: unveiled from the bottom, settling from a slight zoom
    $$("[data-clip]").forEach((fig) => {
      inView(fig, () => {
        animate(fig, { clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"] }, { duration: 1.4, ease: [0.76, 0, 0.24, 1] });
        animate($("img", fig), { scale: [1.18, 1] }, { duration: 2, ease });
      }, { margin: "0px 0px -15% 0px" });
    });

    // Gallery tiles
    $$("[data-tile]").forEach((t) => {
      t.style.opacity = 0;
      inView(t, () => { animate(t, { opacity: [0, 1], y: [40, 0] }, { duration: 1.1, ease }); }, { margin: "0px 0px -8% 0px" });
    });

    // Gentle parallax
    $$("[data-parallax]").forEach((el) => {
      const d = +el.dataset.parallax || -40;
      scroll(animate(el, { y: [-d, d] }, { ease: "linear" }), { target: el, offset: ["start end", "end start"] });
    });
    const orderMedia = $("[data-parallax-bg]");
    if (orderMedia) scroll(animate(orderMedia, { y: ["-8%", "8%"] }, { ease: "linear" }), { target: orderMedia.parentElement, offset: ["start end", "end start"] });

    // Hero drifts and dims as you leave it
    const hero = $(".hero");
    scroll(animate(".hero__content", { y: [0, 120], opacity: [1, 0] }, { ease: "linear" }), { target: hero, offset: ["start start", "end start"] });
    scroll(animate(".hero__media", { y: [0, 160] }, { ease: "linear" }), { target: hero, offset: ["start start", "end start"] });
  } else {
    $$(".bars").forEach((b) => b.classList.add("is-in"));
  }

  /* -------------------------------------------------- favourites marquee */
  const marquee = $("[data-marquee]");
  if (marquee && !reduced) {
    const items = $$(":scope > li", marquee);
    items.forEach((li) => { const c = li.cloneNode(true); c.setAttribute("aria-hidden", "true"); marquee.appendChild(c); });
    marquee.style.setProperty("--marquee-d", items.length * 5 + "s");
    marquee.classList.add("is-animated");
  }

  /* ------------------------------------------------------------- menu */
  const menuEl = $(".menu");
  const tabs = $$("[data-tab]");
  const panels = $$("[data-panel]");
  const search = $("[data-menu-search]");
  const vegBtn = $("[data-menu-veg]");
  const empty = $("[data-menu-empty]");
  let current = tabs[0] && tabs[0].dataset.tab;

  function showPanel(id, focus) {
    if (!id) return;
    const prev = panels.find((p) => !p.hidden && p.dataset.panel !== id);
    const next = panels.find((p) => p.dataset.panel === id);
    current = id;
    tabs.forEach((t) => {
      const on = t.dataset.tab === id;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      if (on) {
        if (focus) t.focus();
        t.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
      }
    });
    const swap = () => {
      panels.forEach((p) => (p.hidden = p !== next));
      if (reduced) return;
      const media = $(".panel__media", next);
      M.animate(media, { clipPath: ["inset(0 0 100% 0)", "inset(0 0 0% 0)"] }, { duration: 0.9, ease: [0.76, 0, 0.24, 1] });
      M.animate($(".panel__media img", next), { scale: [1.15, 1] }, { duration: 1.4, ease });
      M.animate($$(".dish:not([hidden])", next), { opacity: [0, 1], y: [18, 0] }, { duration: 0.7, delay: M.stagger(0.04, { startDelay: 0.1 }), ease });
    };
    if (prev && !reduced) M.animate(prev, { opacity: [1, 0], y: [0, -10] }, { duration: 0.25, ease }).then(() => { M.animate(prev, { opacity: 1, y: 0 }, { duration: 0 }); swap(); });
    else swap();
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => {
      if (search.value || vegBtn.getAttribute("aria-pressed") === "true") {
        // leaving search mode returns to tabbed browsing
        if (search.value) { search.value = ""; applyFilter(); }
      }
      showPanel(t.dataset.tab);
      const top = menuEl.querySelector(".menu__panels").getBoundingClientRect().top + window.scrollY - 240;
      if (window.scrollY > top + 40) window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
    });
    t.addEventListener("keydown", (e) => {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); showPanel(tabs[j].dataset.tab, true); }
    });
  });

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function applyFilter() {
    const q = search.value.trim().toLowerCase();
    const veg = vegBtn.getAttribute("aria-pressed") === "true";
    menuEl.classList.toggle("menu--searching", !!q);
    let total = 0;
    panels.forEach((p) => {
      let n = 0;
      $$(".dish", p).forEach((d) => {
        const ok = (!q || d.dataset.name.includes(q)) && (!veg || d.dataset.veg === "1");
        d.hidden = !ok;
        const name = $(".dish__name", d);
        if (!name.dataset.text) name.dataset.text = name.textContent;
        name.innerHTML = q && ok ? name.dataset.text.replace(new RegExp(`(${escRe(q)})`, "ig"), "<mark>$1</mark>") : name.dataset.text;
        if (ok) n++;
      });
      p.dataset.empty = n === 0;
      total += n;
    });
    if (!q) panels.forEach((p) => (p.hidden = p.dataset.panel !== current));
    empty.hidden = total > 0;
  }
  search.addEventListener("input", applyFilter);
  search.addEventListener("keydown", (e) => { if (e.key === "Escape") { search.value = ""; applyFilter(); } });
  vegBtn.addEventListener("click", () => {
    vegBtn.setAttribute("aria-pressed", vegBtn.getAttribute("aria-pressed") !== "true");
    applyFilter();
    if (!search.value) {
      const visible = panels.find((p) => p.dataset.panel === current);
      if (visible && visible.dataset.empty === "true") {
        const firstWith = panels.find((p) => p.dataset.empty !== "true");
        if (firstWith) showPanel(firstWith.dataset.panel);
      } else if (!reduced) {
        M.animate($$(".dish:not([hidden])", visible), { opacity: [0, 1], y: [12, 0] }, { duration: 0.6, delay: M.stagger(0.03), ease });
      }
    }
  });
  $("[data-menu-clear]").addEventListener("click", () => {
    search.value = ""; vegBtn.setAttribute("aria-pressed", "false"); applyFilter(); search.focus();
  });

  /* ------------------------------------------------- gallery strip arrows */
  const strip = $("[data-strip]");
  if (strip) {
    const by = (dir) => {
      const tile = $(".tile", strip);
      const w = tile ? tile.getBoundingClientRect().width + 16 : strip.clientWidth * 0.8;
      strip.scrollBy({ left: dir * w, behavior: reduced ? "auto" : "smooth" });
    };
    $("[data-strip-prev]").addEventListener("click", () => by(-1));
    $("[data-strip-next]").addEventListener("click", () => by(1));
  }

  /* --------------------------------------------------------- lightbox */
  const lb = $("[data-lightbox]");
  const lbImg = $("[data-lb-img]"), lbCap = $("[data-lb-cap]"), lbCount = $("[data-lb-count]");
  const tiles = $$("[data-lb-open]");
  let idx = 0, opener = null;
  function render(dir = 0) {
    const t = tiles[idx];
    const set = () => {
      lbImg.src = t.dataset.full; lbImg.alt = t.dataset.alt; lbCap.textContent = t.dataset.caption;
      lbCount.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(tiles.length).padStart(2, "0")}`;
    };
    if (reduced || !dir) { set(); if (!reduced) M.animate(lbImg, { opacity: [0, 1], scale: [0.96, 1] }, { duration: 0.6, ease }); return; }
    M.animate(lbImg, { opacity: 0, x: -30 * dir }, { duration: 0.2 }).then(() => {
      set();
      const go = () => M.animate(lbImg, { opacity: [0, 1], x: [30 * dir, 0] }, { duration: 0.5, ease });
      if (lbImg.complete) go(); else lbImg.onload = () => { lbImg.onload = null; go(); };
    });
  }
  function openLb(i) {
    idx = i; opener = document.activeElement;
    lb.hidden = false; document.body.style.overflow = "hidden";
    if (!reduced) M.animate(lb, { opacity: [0, 1] }, { duration: 0.4 });
    render(0);
    $("[data-lb-close]").focus();
  }
  function closeLb() {
    const done = () => { lb.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); };
    if (reduced) return done();
    M.animate(lb, { opacity: 0 }, { duration: 0.3 }).then(() => { lb.style.opacity = ""; done(); });
  }
  const step = (d) => { idx = (idx + d + tiles.length) % tiles.length; render(d); };
  tiles.forEach((t, i) => t.addEventListener("click", () => openLb(i)));
  $("[data-lb-close]").addEventListener("click", closeLb);
  $("[data-lb-prev]").addEventListener("click", () => step(-1));
  $("[data-lb-next]").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "Tab") {
      const f = $$("button", lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let sx = null;
  lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* -------------------------------------------------------------- map */
  const mapBtn = $("[data-map-load]");
  if (mapBtn) mapBtn.addEventListener("click", () => {
    const frame = $("[data-map]");
    const f = document.createElement("iframe");
    f.title = "Map showing Taj Mahal, 1–2 Milford Road, Haverfordwest";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.src = "https://maps.google.com/maps?q=Taj+Mahal,+1-2+Milford+Road,+Haverfordwest+SA61+1PJ&z=16&output=embed";
    frame.appendChild(f);
    frame.classList.add("is-loaded");
    $(".map__placeholder", frame).remove();
  });
})();
