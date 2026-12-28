// GOD Tweaker — popup (quick controls)

const $ = (id) => document.getElementById(id);

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1600);
}

async function load() {
  const s = await chrome.storage.sync.get(null);
  document.documentElement.dataset.theme = s.theme || "dark";

  $("fontEnabled").checked = !!s.font?.enabled;
  $("accentEnabled").checked = !!s.accent?.enabled;
  $("accentColor").value = s.accent?.color || "#ffffff";
  $("lineHeightEnabled").checked = !!s.lineHeight?.enabled;
  $("lineHeight").value = s.lineHeight?.value ?? 1.6;
  $("lineHeightOut").textContent = Number(s.lineHeight?.value ?? 1.6).toFixed(2);
}

async function save(patch) {
  const s = await chrome.storage.sync.get(null);
  const merged = { ...s, ...patch };
  await chrome.storage.sync.set(merged);
}

$("fontEnabled").addEventListener("change", async (e) => {
  const s = await chrome.storage.sync.get(null);
  await save({ font: { ...s.font, enabled: e.target.checked } });
  toast(e.target.checked ? "Font enabled" : "Font disabled");
});

$("accentEnabled").addEventListener("change", async (e) => {
  const s = await chrome.storage.sync.get(null);
  await save({ accent: { ...s.accent, enabled: e.target.checked } });
  toast(e.target.checked ? "Accent enabled" : "Accent disabled");
});

$("accentColor").addEventListener("input", async (e) => {
  const s = await chrome.storage.sync.get(null);
  await save({ accent: { ...s.accent, color: e.target.value, enabled: true } });
  $("accentEnabled").checked = true;
});

$("lineHeightEnabled").addEventListener("change", async (e) => {
  const s = await chrome.storage.sync.get(null);
  await save({ lineHeight: { ...s.lineHeight, enabled: e.target.checked } });
  toast(e.target.checked ? "Line height enabled" : "Line height disabled");
});

$("lineHeight").addEventListener("input", async (e) => {
  const v = Number(e.target.value);
  $("lineHeightOut").textContent = v.toFixed(2);
  const s = await chrome.storage.sync.get(null);
  await save({ lineHeight: { ...s.lineHeight, value: v, enabled: true } });
  $("lineHeightEnabled").checked = true;
});

$("themeBtn").addEventListener("click", async () => {
  const s = await chrome.storage.sync.get(null);
  const next = s.theme === "light" ? "dark" : "light";
  await save({ theme: next });
  document.documentElement.dataset.theme = next;
  toast(next === "light" ? "Light theme" : "Dark theme");
});

const openOptions = () =>
  chrome.tabs.create({ url: chrome.runtime.getURL("newtab.html?settings=1") });
$("openOptions").addEventListener("click", openOptions);
$("openOptions2").addEventListener("click", openOptions);

load();
