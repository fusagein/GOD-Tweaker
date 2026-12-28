// GOD Tweaker — new tab page (fast IndexedDB background + appearance effects + custom right-click menu)

(function () {
  const $ = (id) => document.getElementById(id);
  let activeObjUrl = null;
  let lastBgKey = "";

  let usePersianDigits = false;
  let usePersianCalendar = false;

  function toPersianDigits(str) {
    return String(str).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  }

  function tick() {
    const now = new Date();
    let timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    let dateStr;
    if (usePersianCalendar) {
      try {
        dateStr = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
          weekday: "long", year: "numeric", month: "long", day: "numeric"
        }).format(now);
      } catch {
        dateStr = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
      }
    } else {
      dateStr = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
    }
    if (usePersianDigits) {
      timeStr = toPersianDigits(timeStr);
      dateStr = toPersianDigits(dateStr);
    }
    $("clock").textContent = timeStr;
    $("date").textContent = dateStr;
  }

  function revokeObjUrl() {
    if (activeObjUrl) {
      URL.revokeObjectURL(activeObjUrl);
      activeObjUrl = null;
    }
  }

  async function renderBg(nt, force) {
    const layer = $("bgLayer");
    const overlay = $("bgOverlay");
    const bgType = nt.bgType || "none";
    const bgUrl = nt.bgUrl || "";
    const alpha = nt.bgOverlay ?? 0.5;

    if (bgType === "none") {
      revokeObjUrl();
      layer.innerHTML = "";
      lastBgKey = "none";
      overlay.style.background = "transparent";
      return;
    }

    const stored = await BgDB.get();
    const useStored = stored && stored.type === bgType;
    const key = useStored
      ? `db:${bgType}:${stored.blob.size}:${stored.blob.type}`
      : `url:${bgType}:${bgUrl}`;

    if (force || key !== lastBgKey) {
      revokeObjUrl();
      layer.innerHTML = "";
      lastBgKey = key;

      let src = "";
      if (useStored) {
        activeObjUrl = URL.createObjectURL(stored.blob);
        src = activeObjUrl;
      } else if (bgUrl) {
        src = bgUrl;
      }

      if (src) {
        if (bgType === "video") {
          const v = document.createElement("video");
          v.src = src;
          v.autoplay = true;
          v.muted = !nt.bgSound;
          v.loop = true;
          v.playsInline = true;
          v.preload = "auto";
          layer.appendChild(v);
        } else {
          const img = document.createElement("img");
          img.src = src;
          img.alt = "";
          img.decoding = "async";
          layer.appendChild(img);
        }
      }
    }

    overlay.style.background = layer.firstChild
      ? `rgba(16,16,16,${alpha})`
      : "transparent";
    if (layer.firstChild) {
      layer.firstChild.style.objectFit = nt.bgFit || "cover";
    }
  }

  // ---------- realistic falling snow ----------
  const snowCanvas = $("snowCanvas");
  const snowCtx = snowCanvas.getContext("2d");
  let snowRaf = null;
  let flakes = [];

  function resizeSnow() {
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }

  function initFlakes() {
    const count = Math.min(85, Math.floor((window.innerWidth * window.innerHeight) / 20000));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * snowCanvas.width,
      y: Math.random() * snowCanvas.height,
      r: Math.random() * 5.5 + 3.2,
      speedY: Math.random() * 1.15 + 0.4,
      drift: Math.random() * 0.5 - 0.25,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      alpha: Math.random() * 0.55 + 0.35
    }));
  }

  function drawSnowflake(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      // main arm
      ctx.moveTo(0, 0);
      ctx.lineTo(cos * r, sin * r);
      // branched V near tip
      const bx = cos * r * 0.62;
      const by = sin * r * 0.62;
      const br = r * 0.34;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.62) * br, by + Math.sin(a + 0.62) * br);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.62) * br, by + Math.sin(a - 0.62) * br);
    }
    ctx.stroke();
  }

  function drawSnow() {
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowCtx.lineCap = "round";
    for (const f of flakes) {
      f.phase += 0.014;
      f.angle += f.spin;
      f.y += f.speedY;
      f.x += f.drift + Math.sin(f.phase) * 0.35;
      if (f.y > snowCanvas.height + 12) {
        f.y = -12;
        f.x = Math.random() * snowCanvas.width;
      }
      if (f.x > snowCanvas.width + 12) f.x = -12;
      if (f.x < -12) f.x = snowCanvas.width + 12;

      snowCtx.save();
      snowCtx.translate(f.x, f.y);
      snowCtx.rotate(f.angle);
      snowCtx.strokeStyle = `rgba(255,255,255,${f.alpha})`;
      snowCtx.lineWidth = Math.max(0.9, f.r * 0.14);
      drawSnowflake(snowCtx, f.r);
      snowCtx.restore();
    }
    snowRaf = requestAnimationFrame(drawSnow);
  }

  function setSnow(on) {
    if (on) {
      if (snowRaf) return;
      resizeSnow();
      initFlakes();
      snowCanvas.classList.add("on");
      snowRaf = requestAnimationFrame(drawSnow);
    } else {
      if (snowRaf) {
        cancelAnimationFrame(snowRaf);
        snowRaf = null;
      }
      snowCanvas.classList.remove("on");
      snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }
  }

  window.addEventListener("resize", () => {
    if (snowRaf) resizeSnow();
  });

  // ---------- opening-only CRT effect ----------
  let crtPlayed = false;
  function playOpenEffect(effect, dur) {
    document.documentElement.style.setProperty("--fx-duration", `${dur}s`);
    if (effect === "crt" && !crtPlayed) {
      crtPlayed = true;
      document.body.classList.add("open-crt");
      document.body.addEventListener(
        "animationend",
        () => document.body.classList.remove("open-crt"),
        { once: true }
      );
    }
  }

  function applySnapshot(snap) {
    if (!snap) return;
    document.documentElement.dataset.theme = snap.theme || "dark";
    playOpenEffect(snap.effect, snap.effectDuration ?? 0.7);
    setSnow(!!snap.snow);
    document.body.classList.toggle("liquid-glass", !!snap.liquidGlass);
    const lg = {
      blur: 0, refract: 0.69, chrom: 0.3, edge: 0.05, spec: 0,
      fresnel: 0.36, distort: 0, radius: 40, zRadius: 40, opacity: 1,
      sat: 0, bright: 0, shadow: 0.3, shadowSpread: 10, bevel: 0,
      ...(snap.lgConfig || {})
    };
    const r = document.documentElement.style;
    r.setProperty("--lg-blur", `${(lg.blur * 24).toFixed(1)}px`);
    r.setProperty("--lg-sat", String(1 + lg.sat));
    r.setProperty("--lg-bright", String(1 + lg.bright));
    r.setProperty("--lg-opacity", String(lg.opacity));
    r.setProperty("--lg-radius", `${lg.radius}px`);
    r.setProperty("--lg-edge", String(Math.min(0.9, 0.08 + lg.edge + lg.fresnel * 0.5)));
    r.setProperty("--lg-rim-top", String(Math.min(1, 0.15 + lg.spec * 0.8 + lg.fresnel * 0.6)));
    r.setProperty("--lg-chrom-alpha", String((lg.chrom * 0.45).toFixed(2)));
    r.setProperty("--lg-shadow", String(lg.shadow));
    r.setProperty("--lg-shadow-spread", `${lg.shadowSpread}px`);
    r.setProperty("--lg-bg-alpha", String((0.02 + lg.blur * 0.12 + lg.spec * 0.08).toFixed(3)));
    const turb = $("lgTurb");
    if (turb) {
      const fx = (0.008 + lg.distort * 0.045).toFixed(4);
      const fy = (0.010 + lg.distort * 0.045).toFixed(4);
      turb.setAttribute("baseFrequency", `${fx} ${fy}`);
    }
    const nBlur = $("lgNoiseBlur");
    if (nBlur) {
      nBlur.setAttribute("stdDeviation", (0.5 + (lg.zRadius / 100) * 5).toFixed(2));
    }
    const bNode = $("lgBlurNode");
    if (bNode) {
      bNode.setAttribute("stdDeviation", (lg.blur * 14).toFixed(2));
    }
    const baseScale = Math.round((lg.refract + lg.distort * 0.8) * (lg.bevel ? 85 : 55));
    const spread = Math.round(lg.chrom * 36);
    const dR = $("lgDispR"), dG = $("lgDispG"), dB = $("lgDispB");
    if (dR) dR.setAttribute("scale", String(baseScale + spread));
    if (dG) dG.setAttribute("scale", String(baseScale));
    if (dB) dB.setAttribute("scale", String(Math.max(0, baseScale - spread)));
    window.dispatchEvent(new CustomEvent("godtweaker:lg", { detail: { enabled: !!snap.liquidGlass, config: lg } }));

    // custom tab bar
    document.title = snap.tabTitle || "New Tab";
    const fav = document.querySelector('link[rel="icon"]');
    if (fav) fav.href = snap.tabIcon || "icons/icon48.png";

    // persian clock & calendar
    usePersianDigits = !!snap.persianDigits;
    usePersianCalendar = !!snap.persianCalendar;
    tick();

    // layout
    const lay = snap.layout || {};
    const main = document.querySelector(".nt");
    if (main) {
      main.style.justifyContent = lay.alignY || "center";
      main.style.alignItems = lay.alignX || "center";
      main.style.textAlign = lay.alignX === "flex-start" ? "left" : lay.alignX === "flex-end" ? "right" : "center";
    }
    $("clock").style.fontSize = `${lay.clockSize ?? 84}px`;
    const gap = lay.gap ?? 36;
    $("searchForm").style.marginTop = `${gap}px`;
    $("links").style.marginTop = `${gap}px`;

    $("clock").style.display = snap.showClock === false ? "none" : "";
    $("date").style.display = snap.showClock === false ? "none" : "";
    $("searchForm").style.display = snap.showSearch === false ? "none" : "";

    const wrap = $("links");
    wrap.classList.toggle("cards", snap.linkStyle === "card");
    wrap.innerHTML = "";
    for (const link of snap.links || []) {
      const a = document.createElement("a");
      a.className = "link-chip";
      a.href = link.url;
      a.innerHTML = `<span class="dot"></span>${escapeHtml(link.title)}`;
      wrap.appendChild(a);
    }
  }

  async function load(forceBg = false) {
    const s = await chrome.storage.sync.get(null);
    const nt = s.newtab || {};
    const snap = {
      theme: s.theme || "dark",
      effect: nt.effect === "crt" ? "crt" : "none",
      effectDuration: nt.effectDuration ?? 0.7,
      snow: !!nt.snow,
      liquidGlass: !!nt.liquidGlass,
      lgConfig: nt.lgConfig || { blur: 0, refract: 42, edge: 0.45, bright: 1, sat: 1, shadow: 0.3 },
      tabTitle: nt.tabTitle || "New Tab",
      tabIcon: nt.tabIcon || "",
      persianDigits: !!nt.persianDigits,
      persianCalendar: !!nt.persianCalendar,
      layout: nt.layout || { alignY: "center", alignX: "center", clockSize: 84, gap: 36 },
      linkStyle: nt.linkStyle || "pill",
      showClock: nt.showClock !== false,
      showSearch: nt.showSearch !== false,
      links: nt.links || []
    };
    try { localStorage.setItem("gt_snap", JSON.stringify(snap)); } catch {}
    applySnapshot(snap);
    await renderBg(nt, forceBg);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  $("searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("searchInput").value.trim();
    if (!text) return;
    chrome.search.query({ text, disposition: "CURRENT_TAB" });
  });

  // ---------- category tabs ----------
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      tabPanes.forEach((p) => {
        const active = p.dataset.pane === target;
        p.classList.remove("active");
        if (active) {
          void p.offsetWidth; // restart smooth morph animation
          p.classList.add("active");
        }
      });
    });
  });

  // ---------- settings drawer ----------
  const drawer = $("settingsDrawer");
  const backdrop = $("drawerBackdrop");

  function openDrawer() {
    closeCtxMenu();
    window.dispatchEvent(new Event("godtweaker:settingsopen"));
    drawer.classList.add("open");
    backdrop.classList.add("open");
  }
  function closeDrawer() {
    drawer.classList.remove("open");
    backdrop.classList.remove("open");
  }

  $("drawerClose").addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCtxMenu();
      closeDrawer();
    }
  });

  // ---------- custom right-click menu ----------
  const ctxMenu = $("ctxMenu");

  function closeCtxMenu() {
    ctxMenu.classList.remove("open");
  }

  document.addEventListener("contextmenu", (e) => {
    if (drawer.contains(e.target)) return; // keep normal menu inside inputs if needed
    e.preventDefault();
    const x = Math.min(e.clientX, window.innerWidth - 170);
    const y = Math.min(e.clientY, window.innerHeight - 60);
    ctxMenu.style.left = x + "px";
    ctxMenu.style.top = y + "px";
    ctxMenu.classList.add("open");
  });

  document.addEventListener("click", (e) => {
    if (!ctxMenu.contains(e.target)) closeCtxMenu();
  });

  $("ctxSettings").addEventListener("click", openDrawer);

  // deep-link from context menu / popup: newtab.html?settings=1
  if (new URLSearchParams(location.search).get("settings") === "1") {
    setTimeout(openDrawer, 350);
  }

  // live updates (lightweight)
  window.addEventListener("godtweaker:bgchange", () => load(true));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "sync" && (changes.newtab || changes.theme)) {
      load(false);
    }
  });

  window.addEventListener("beforeunload", revokeObjUrl);

  // instant first-frame render from localStorage snapshot (no flash)
  tick();
  try {
    const cached = localStorage.getItem("gt_snap");
    if (cached) applySnapshot(JSON.parse(cached));
  } catch {}
  setInterval(tick, 1000);
  load(true);
})();
