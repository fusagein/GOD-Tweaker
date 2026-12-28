// GOD Tweaker — options page (full settings)

const $ = (id) => document.getElementById(id);

const PRESETS = ["#ffffff", "#4da3ff", "#7c5cff", "#00d084", "#ffb020", "#ff5c5c", "#ff7ac6", "#00c2d1"];

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1800);
}

async function getSettings() {
  return chrome.storage.sync.get(null);
}

async function save(patch) {
  const s = await getSettings();
  await chrome.storage.sync.set({ ...s, ...patch });
}

/* ---------------- load ---------------- */
async function load() {
  const s = await getSettings();
  document.documentElement.dataset.theme = s.theme || "dark";

  $("themeSelect").value = s.theme || "dark";

  $("fontEnabled").checked = !!s.font?.enabled;
  $("fontFamily").value = s.font?.family || "Inter";
  $("fontSize").value = s.font?.size ?? 16;
  $("fontSizeOut").textContent = `${s.font?.size ?? 16}px`;

  $("accentEnabled").checked = !!s.accent?.enabled;
  $("accentColor").value = s.accent?.color || "#ffffff";
  renderPresets(s.accent?.color);

  $("lineHeightEnabled").checked = !!s.lineHeight?.enabled;
  $("lineHeight").value = s.lineHeight?.value ?? 1.6;
  $("lineHeightOut").textContent = Number(s.lineHeight?.value ?? 1.6).toFixed(2);
  $("letterSpacing").value = s.lineHeight?.letterSpacing ?? 0;
  $("letterSpacingOut").textContent = `${Number(s.lineHeight?.letterSpacing ?? 0).toFixed(1)}px`;

  $("ntClock").checked = !!s.newtab?.showClock;
  $("ntSearch").checked = !!s.newtab?.showSearch;
  $("ntBgType").value = s.newtab?.bgType || "none";
  $("ntBgUrl").value = s.newtab?.bgUrl || "";
  const ov = s.newtab?.bgOverlay ?? 0.5;
  $("ntBgOverlay").value = ov;
  $("ntBgOverlayOut").textContent = `${Math.round(ov * 100)}%`;
  $("ntBgSound").checked = !!s.newtab?.bgSound;
  $("ntBgFit").value = s.newtab?.bgFit || "cover";
  $("ntEffect").value = s.newtab?.effect === "crt" ? "crt" : "none";
  const fxDur = s.newtab?.effectDuration ?? 0.7;
  $("ntEffectDuration").value = fxDur;
  $("ntEffectDurationOut").textContent = `${Number(fxDur).toFixed(2)}s`;
  $("ntSnow").checked = !!s.newtab?.snow;
  const lgOn = !!s.newtab?.liquidGlass;
  $("ntLiquidGlass").checked = lgOn;
  $("ntLgDetails").classList.toggle("open", lgOn);
  const lg = {
    blur: 0, refract: 0.69, chrom: 0.3, edge: 0.05, spec: 0,
    fresnel: 0.36, distort: 0, radius: 40, zRadius: 40, opacity: 1,
    sat: 0, bright: 0, shadow: 0.3, shadowSpread: 10, bevel: 0,
    ...(s.newtab?.lgConfig || {})
  };
  $("lgBlur").value = lg.blur; $("lgBlurOut").textContent = lg.blur;
  $("lgRefract").value = lg.refract; $("lgRefractOut").textContent = lg.refract;
  $("lgChrom").value = lg.chrom; $("lgChromOut").textContent = lg.chrom;
  $("lgEdge").value = lg.edge; $("lgEdgeOut").textContent = lg.edge;
  $("lgSpec").value = lg.spec; $("lgSpecOut").textContent = lg.spec;
  $("lgFresnel").value = lg.fresnel; $("lgFresnelOut").textContent = lg.fresnel;
  $("lgDistort").value = lg.distort; $("lgDistortOut").textContent = lg.distort;
  $("lgRadius").value = lg.radius; $("lgRadiusOut").textContent = lg.radius;
  $("lgZRadius").value = lg.zRadius; $("lgZRadiusOut").textContent = lg.zRadius;
  $("lgOpacity").value = lg.opacity; $("lgOpacityOut").textContent = lg.opacity;
  $("lgSat").value = lg.sat; $("lgSatOut").textContent = lg.sat;
  $("lgBright").value = lg.bright; $("lgBrightOut").textContent = lg.bright;
  $("lgShadow").value = lg.shadow; $("lgShadowOut").textContent = lg.shadow;
  $("lgShadowSpread").value = lg.shadowSpread; $("lgShadowSpreadOut").textContent = lg.shadowSpread;
  $("lgBevel").value = lg.bevel; $("lgBevelOut").textContent = lg.bevel;
  $("ntPersianDigits").checked = !!s.newtab?.persianDigits;
  $("ntPersianCalendar").checked = !!s.newtab?.persianCalendar;
  $("ntTabTitle").value = s.newtab?.tabTitle || "New Tab";
  $("ntTabIcon").value = s.newtab?.tabIcon || "";
  const lay = s.newtab?.layout || {};
  $("ntAlignY").value = lay.alignY || "center";
  $("ntAlignX").value = lay.alignX || "center";
  const cSize = lay.clockSize ?? 84;
  $("ntClockSize").value = cSize;
  $("ntClockSizeOut").textContent = `${cSize}px`;
  const gap = lay.gap ?? 36;
  $("ntGap").value = gap;
  $("ntGapOut").textContent = `${gap}px`;
  $("ntLinkStyle").value = s.newtab?.linkStyle || "pill";
  syncBgRows();
  $("ntLinks").value = (s.newtab?.links || [])
    .map((l) => `${l.title} | ${l.url}`)
    .join("\n");

  renderRules(s.bypass?.rules || []);
}

/* ---------------- presets ---------------- */
function renderPresets(active) {
  const wrap = $("presets");
  wrap.innerHTML = "";
  for (const c of PRESETS) {
    const el = document.createElement("div");
    el.className = "preset" + (c === active ? " active" : "");
    el.style.background = c;
    el.title = c;
    el.addEventListener("click", async () => {
      $("accentColor").value = c;
      $("accentEnabled").checked = true;
      const s = await getSettings();
      await save({ accent: { ...s.accent, color: c, enabled: true } });
      renderPresets(c);
      toast(`Accent set to ${c}`);
    });
    wrap.appendChild(el);
  }
}

/* ---------------- theme ---------------- */
$("themeSelect").addEventListener("change", async (e) => {
  await save({ theme: e.target.value });
  document.documentElement.dataset.theme = e.target.value;
  toast(e.target.value === "light" ? "Light theme" : "Dark theme");
});

/* ---------------- font ---------------- */
$("fontEnabled").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ font: { ...s.font, enabled: e.target.checked } });
  toast(e.target.checked ? "Font enabled" : "Font disabled");
});

$("fontFamily").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ font: { ...s.font, family: e.target.value } });
  toast("Font family updated");
});

$("fontSize").addEventListener("input", async (e) => {
  const v = Number(e.target.value);
  $("fontSizeOut").textContent = `${v}px`;
  const s = await getSettings();
  await save({ font: { ...s.font, size: v } });
});

/* ---------------- accent ---------------- */
$("accentEnabled").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ accent: { ...s.accent, enabled: e.target.checked } });
  toast(e.target.checked ? "Accent enabled" : "Accent disabled");
});

$("accentColor").addEventListener("input", async (e) => {
  const s = await getSettings();
  await save({ accent: { ...s.accent, color: e.target.value, enabled: true } });
  $("accentEnabled").checked = true;
  renderPresets(e.target.value);
});

/* ---------------- line height ---------------- */
$("lineHeightEnabled").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ lineHeight: { ...s.lineHeight, enabled: e.target.checked } });
  toast(e.target.checked ? "Line height enabled" : "Line height disabled");
});

$("lineHeight").addEventListener("input", async (e) => {
  const v = Number(e.target.value);
  $("lineHeightOut").textContent = v.toFixed(2);
  const s = await getSettings();
  await save({ lineHeight: { ...s.lineHeight, value: v } });
});

$("letterSpacing").addEventListener("input", async (e) => {
  const v = Number(e.target.value);
  $("letterSpacingOut").textContent = `${v.toFixed(1)}px`;
  const s = await getSettings();
  await save({ lineHeight: { ...s.lineHeight, letterSpacing: v } });
});

/* ---------------- bypass rules ---------------- */
function renderRules(rules) {
  const list = $("rulesList");
  list.innerHTML = "";
  if (!rules.length) {
    list.innerHTML = `<div class="empty">No bypass rules yet. Add your first rule below.</div>`;
    return;
  }
  rules.forEach((r, i) => {
    const el = document.createElement("div");
    el.className = "rule";
    el.innerHTML = `
      <div class="rule-main">
        <div class="rule-from">${escapeHtml(r.from)}</div>
        <div class="rule-to">${r.type === "block" ? "Blocked" : "→ " + escapeHtml(r.to)}</div>
      </div>
      <span class="badge">${r.type}</span>
      <button class="icon-btn" title="Toggle" data-act="toggle">◐</button>
      <button class="icon-btn" title="Delete" data-act="delete">✕</button>`;
    el.querySelector('[data-act="toggle"]').addEventListener("click", async () => {
      const s = await getSettings();
      const rs = [...s.bypass.rules];
      rs[i].enabled = !rs[i].enabled;
      await save({ bypass: { rules: rs } });
      renderRules(rs);
    });
    el.querySelector('[data-act="delete"]').addEventListener("click", async () => {
      const s = await getSettings();
      const rs = s.bypass.rules.filter((_, j) => j !== i);
      await save({ bypass: { rules: rs } });
      renderRules(rs);
      toast("Rule deleted");
    });
    list.appendChild(el);
  });
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

$("addRule").addEventListener("click", async () => {
  const from = $("ruleFrom").value.trim();
  const to = $("ruleTo").value.trim();
  if (!from) {
    toast("Enter a 'From' pattern first");
    return;
  }
  const s = await getSettings();
  const rules = [...(s.bypass?.rules || [])];
  rules.push({
    from,
    to: to || "",
    type: to ? "redirect" : "block",
    enabled: true
  });
  await save({ bypass: { rules } });
  $("ruleFrom").value = "";
  $("ruleTo").value = "";
  renderRules(rules);
  toast("Rule added");
});

/* ---------------- new tab ---------------- */
$("ntClock").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, showClock: e.target.checked } });
});

$("ntSearch").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, showSearch: e.target.checked } });
});

function syncBgRows() {
  const t = $("ntBgType").value;
  const details = $("ntBgDetails");
  if (details) details.classList.toggle("open", t !== "none");
  $("ntBgUrlRow").style.display = "";
  $("ntBgUploadRow").style.display = "";
  $("ntBgSoundRow").style.display = t === "video" ? "" : "none";
  $("ntBgFile").accept = t === "video" ? "video/*" : "image/*";
}

$("ntBgType").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, bgType: e.target.value } });
  syncBgRows();
});

$("ntBgUrl").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, bgUrl: e.target.value.trim() } });
  toast("Background URL saved");
});

const MAX_BG_SIZE = 100 * 1024 * 1024; // 100 MB

$("ntBgFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const type = $("ntBgType").value;
  const isVideo = file.type.startsWith("video/");
  const isImage = file.type.startsWith("image/");

  if (type === "video" && !isVideo) {
    toast("Please select a video file");
    e.target.value = "";
    return;
  }
  if (type === "image" && !isImage) {
    toast("Please select an image file");
    e.target.value = "";
    return;
  }
  if (!isImage && !isVideo) {
    toast("Unsupported file type");
    e.target.value = "";
    return;
  }
  if (file.size > MAX_BG_SIZE) {
    toast("File too large (max 100MB)");
    e.target.value = "";
    return;
  }

  const keyType = isVideo ? "video" : "image";
  await BgDB.set(file, keyType);
  await chrome.storage.local.remove(["bgImageData", "bgVideoData"]);
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, bgType: keyType } });
  window.dispatchEvent(new Event("godtweaker:bgchange"));
  toast(isVideo ? "Wallpaper video saved" : "Wallpaper image saved");
  e.target.value = "";
});

$("ntBgRemove").addEventListener("click", async () => {
  await BgDB.clear();
  await chrome.storage.local.remove(["bgImageData", "bgVideoData"]);
  window.dispatchEvent(new Event("godtweaker:bgchange"));
  toast("Uploaded background removed");
});

let overlayTimer;
$("ntBgOverlay").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  $("ntBgOverlayOut").textContent = `${Math.round(v * 100)}%`;
  const overlay = $("bgOverlay");
  if (overlay) overlay.style.background = `rgba(16,16,16,${v})`;
  clearTimeout(overlayTimer);
  overlayTimer = setTimeout(async () => {
    const s = await getSettings();
    await save({ newtab: { ...s.newtab, bgOverlay: v } });
  }, 150);
});

$("ntEffect").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, effect: e.target.value } });
  toast("Appearance effect updated");
});

let fxDurTimer;
$("ntEffectDuration").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  $("ntEffectDurationOut").textContent = `${v.toFixed(2)}s`;
  document.documentElement.style.setProperty("--fx-duration", `${v}s`);
  clearTimeout(fxDurTimer);
  fxDurTimer = setTimeout(async () => {
    const s = await getSettings();
    await save({ newtab: { ...s.newtab, effectDuration: v } });
  }, 150);
});

$("ntBgSound").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, bgSound: e.target.checked } });
  const v = document.querySelector("#bgLayer video");
  if (v) {
    v.muted = !e.target.checked;
    if (e.target.checked) v.play().catch(() => {});
  }
});

$("ntBgFit").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, bgFit: e.target.value } });
  const media = document.querySelector("#bgLayer img, #bgLayer video");
  if (media) media.style.objectFit = e.target.value;
});

$("ntSnow").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, snow: e.target.checked } });
});

$("ntLiquidGlass").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, liquidGlass: e.target.checked } });
  document.body.classList.toggle("liquid-glass", e.target.checked);
  $("ntLgDetails").classList.toggle("open", e.target.checked);
});

const LG_DEFAULTS = {
  blur: 0, refract: 0.69, chrom: 0.3, edge: 0.05, spec: 0,
  fresnel: 0.36, distort: 0, radius: 40, zRadius: 40, opacity: 1,
  sat: 0, bright: 0, shadow: 0.3, shadowSpread: 10, bevel: 0
};
function applyLgToDom(lg) {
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
  window.dispatchEvent(new CustomEvent("godtweaker:lg", { detail: { enabled: document.body.classList.contains("liquid-glass"), config: lg } }));
}

let lgTimer;
function bindLgSlider(id, outId, key) {
  $(id).addEventListener("input", async (e) => {
    const v = Number(e.target.value);
    $(outId).textContent = String(v);
    const s = await getSettings();
    const lgConfig = { ...LG_DEFAULTS, ...(s.newtab?.lgConfig || {}), [key]: v };
    applyLgToDom(lgConfig);
    clearTimeout(lgTimer);
    lgTimer = setTimeout(async () => {
      const cur = await getSettings();
      await save({ newtab: { ...cur.newtab, lgConfig } });
    }, 120);
  });
}
[
  ["lgBlur", "lgBlurOut", "blur"],
  ["lgRefract", "lgRefractOut", "refract"],
  ["lgChrom", "lgChromOut", "chrom"],
  ["lgEdge", "lgEdgeOut", "edge"],
  ["lgSpec", "lgSpecOut", "spec"],
  ["lgFresnel", "lgFresnelOut", "fresnel"],
  ["lgDistort", "lgDistortOut", "distort"],
  ["lgRadius", "lgRadiusOut", "radius"],
  ["lgZRadius", "lgZRadiusOut", "zRadius"],
  ["lgOpacity", "lgOpacityOut", "opacity"],
  ["lgSat", "lgSatOut", "sat"],
  ["lgBright", "lgBrightOut", "bright"],
  ["lgShadow", "lgShadowOut", "shadow"],
  ["lgShadowSpread", "lgShadowSpreadOut", "shadowSpread"],
  ["lgBevel", "lgBevelOut", "bevel"]
].forEach(([id, out, key]) => bindLgSlider(id, out, key));

$("ntPersianDigits").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, persianDigits: e.target.checked } });
});

$("ntPersianCalendar").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, persianCalendar: e.target.checked } });
});

$("ntTabTitle").addEventListener("change", async (e) => {
  const title = e.target.value.trim() || "New Tab";
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, tabTitle: title } });
  document.title = title;
  toast("Tab title saved");
});

$("ntTabIcon").addEventListener("change", async (e) => {
  const icon = e.target.value.trim();
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, tabIcon: icon } });
  const link = document.querySelector('link[rel="icon"]');
  if (link) link.href = icon || "icons/icon48.png";
  toast("Tab icon saved");
});

$("ntAlignY").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, layout: { ...(s.newtab?.layout || {}), alignY: e.target.value } } });
});

$("ntAlignX").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, layout: { ...(s.newtab?.layout || {}), alignX: e.target.value } } });
});

let layoutTimer;
$("ntClockSize").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  $("ntClockSizeOut").textContent = `${v}px`;
  const clk = $("clock");
  if (clk) clk.style.fontSize = `${v}px`;
  clearTimeout(layoutTimer);
  layoutTimer = setTimeout(async () => {
    const s = await getSettings();
    await save({ newtab: { ...s.newtab, layout: { ...(s.newtab?.layout || {}), clockSize: v } } });
  }, 150);
});

$("ntGap").addEventListener("input", (e) => {
  const v = Number(e.target.value);
  $("ntGapOut").textContent = `${v}px`;
  const sEl = $("searchForm");
  const lEl = $("links");
  if (sEl) sEl.style.marginTop = `${v}px`;
  if (lEl) lEl.style.marginTop = `${v}px`;
  clearTimeout(layoutTimer);
  layoutTimer = setTimeout(async () => {
    const s = await getSettings();
    await save({ newtab: { ...s.newtab, layout: { ...(s.newtab?.layout || {}), gap: v } } });
  }, 150);
});

$("ntLinkStyle").addEventListener("change", async (e) => {
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, linkStyle: e.target.value } });
  $("links").classList.toggle("cards", e.target.value === "card");
});

$("saveLinks").addEventListener("click", async () => {
  const lines = $("ntLinks").value.split("\n").map((l) => l.trim()).filter(Boolean);
  const links = [];
  for (const line of lines) {
    const [title, url] = line.split("|").map((p) => p?.trim());
    if (title && url) links.push({ title, url });
  }
  const s = await getSettings();
  await save({ newtab: { ...s.newtab, links } });
  toast(`${links.length} link(s) saved`);
});

/* ---------------- updates ---------------- */
$("checkUpdateBtn").addEventListener("click", async () => {
  const status = $("updateStatus");
  const cur = chrome.runtime.getManifest().version;
  status.textContent = "Checking GitHub releases…";
  try {
    const res = await fetch("https://api.github.com/repos/fusagein/GOD-Tweaker/releases/latest");
    if (!res.ok) throw new Error("Release not found");
    const rel = await res.json();
    const latest = String(rel.tag_name || "").replace(/^v/i, "");
    if (!latest) throw new Error("No tag");
    if (latest !== cur) {
      const zipAsset = (rel.assets || []).find((a) => a.name.endsWith(".zip"));
      const url = zipAsset ? zipAsset.browser_download_url : rel.html_url;
      status.textContent = `New version v${latest} available!`;
      chrome.tabs.create({ url });
      toast(`Update v${latest} found`);
    } else {
      status.textContent = `You're up to date (v${cur})`;
      toast("Already on latest version");
    }
  } catch {
    status.textContent = `Installed: v${cur} · Unable to check right now`;
    toast("Update check failed");
  }
});

/* ---------------- backup ---------------- */
$("exportBtn").addEventListener("click", async () => {
  const s = await getSettings();
  const payload = {
    app: "GOD Tweaker",
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: s
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  await chrome.downloads.download({ url, filename: `god-tweaker-backup-${stamp}.json` });
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  toast("Backup exported");
});

$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const settings = data.settings || data;
    if (!settings || typeof settings !== "object") throw new Error("Invalid backup");
    await chrome.storage.sync.set(settings);
    await load();
    toast("Backup imported");
  } catch {
    toast("Invalid backup file");
  }
  e.target.value = "";
});

$("resetBtn").addEventListener("click", async () => {
  if (!confirm("Reset all GOD Tweaker settings to defaults?")) return;
  await chrome.storage.sync.clear();
  location.reload();
});

let _gtSettingsLoaded = false;
window.addEventListener("godtweaker:settingsopen", () => {
  if (!_gtSettingsLoaded) {
    _gtSettingsLoaded = true;
    load();
  }
});
