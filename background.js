// GOD Tweaker — background service worker
// Responsibilities: default settings, bypass rule sync (declarativeNetRequest)

const DEFAULT_SETTINGS = {
  version: 1,
  theme: "dark",
  font: { enabled: true, family: "Inter", size: 16, weight: 400 },
  accent: { enabled: false, color: "#ffffff" },
  lineHeight: { enabled: false, value: 1.6, letterSpacing: 0 },
  bypass: { rules: [] },
  newtab: {
    showClock: true,
    showSearch: true,
    bgType: "none",
    bgUrl: "",
    bgOverlay: 0.5,
    bgFit: "cover",
    bgSound: false,
    effect: "none",
    effectDuration: 0.7,
    snow: false,
    liquidGlass: false,
    lgConfig: {
      blur: 0, refract: 0.69, chrom: 0.3, edge: 0.05, spec: 0,
      fresnel: 0.36, distort: 0, radius: 40, zRadius: 40, opacity: 1,
      sat: 0, bright: 0, shadow: 0.3, shadowSpread: 10, bevel: 0
    },
    tabTitle: "New Tab",
    tabIcon: "",
    persianCalendar: false,
    persianDigits: false,
    layout: {
      alignY: "center",
      alignX: "center",
      clockSize: 84,
      gap: 36
    },
    linkStyle: "pill",
    links: [
      { title: "YouTube", url: "https://www.youtube.com" },
      { title: "GitHub", url: "https://github.com" },
      { title: "Gmail", url: "https://mail.google.com" },
      { title: "Google", url: "https://www.google.com" }
    ]
  }
};

// Apply bypass rules from storage to declarativeNetRequest dynamic rules
async function syncBypassRules() {
  const { bypass } = await chrome.storage.sync.get("bypass");
  const rules = (bypass?.rules || [])
    .filter((r) => r.enabled)
    .map((r, i) => ({
      id: i + 1,
      priority: 1,
      action:
        r.type === "block"
          ? { type: "block" }
          : { type: "redirect", redirect: { url: r.to } },
      condition: {
        urlFilter: r.from,
        resourceTypes: ["main_frame"]
      }
    }));

  const current = await chrome.declarativeNetRequest.getDynamicRules();
  const removeRuleIds = current.map((r) => r.id);

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds,
    addRules: rules
  });
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.sync.get(null);
  if (!stored.version) {
    await chrome.storage.sync.set(DEFAULT_SETTINGS);
  }
  await syncBypassRules();

  // right-click menu → open settings drawer (slides in from the right)
  chrome.contextMenus.create({
    id: "god-tweaker-settings",
    title: "GOD Tweaker Settings",
    contexts: ["page", "action"]
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "god-tweaker-settings") {
    chrome.tabs.create({ url: chrome.runtime.getURL("newtab.html?settings=1") });
  }
});

// Keep bypass rules in sync whenever settings change
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.bypass) {
    syncBypassRules();
  }
});
