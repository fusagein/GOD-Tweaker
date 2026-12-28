# GOD Tweaker

A minimal, fast, **Manifest V3** Chrome extension for total browser personalization — bundled with local **Inter** & **Vazirmatn** fonts, custom **New Tab** with video/image wallpapers, **iOS 26 Liquid Glass**, realistic **6-point falling snow**, **Persian calendar & digits**, bypass rules, full JSON backup, and built-in **GitHub Release update checker**.

---

## ✨ Features

### 🎨 Website Styling
- **Custom Font** — Apply bundled `Inter` (or system fonts) to all websites with adjustable size.
- **Accent Color** — Customize links, selection highlights, focus rings, and scrollbars.
- **Text Height** — Fine-tune line height and letter spacing across pages.
- **Dark / Light Theme** — Clean `#101010` / `#161616` / `#ffffff` palette with custom glass dropdowns and arrow-free scrollbars.

### 🖼️ Custom New Tab Page
- **Image & Video Wallpapers** — Pick from URL or directly from your device (up to `100MB`, stored locally in `IndexedDB` for zero lag).
- **Fit Modes** — Switch live between `Fill`, `Fit`, and `Stretch`.
- **Video Audio Control** — Unmute or mute background video sound instantly.
- **Custom Layout** — Control vertical/horizontal alignment, clock size, and spacing.
- **Quick Links** — Dedicated tab for managing your shortcuts.
- **Custom Tab Bar** — Set a custom tab title and favicon URL.
- **Persian Clock & Calendar** — Built-in Jalali (Solar Hijri) calendar and Persian digits (`۰۱۲۳۴۵۶۷۸۹`) rendered with bundled `Vazirmatn`.

### ✨ Effects
- **CRT TV Open Effect** — One-shot power-on animation strictly when opening a new tab (configurable `0.00s` – `2.00s`).
- **Falling Snow** — Smooth 6-pointed rotating snowflakes on a lightweight `<canvas>`.
- **iOS 26 Liquid Glass** — Clean, crisp frosted glass styling for New Tab items.

### 🛡️ Bypass Rules
- Block or redirect websites via `declarativeNetRequest` (e.g. `||example.com`).

### 💾 Backup & Updates
- **Full JSON Backup** — Export, import, and factory-reset all settings.
- **GitHub Updates** — Check `fusagein/GOD-Tweaker` releases directly from the settings drawer.

---

## 📦 Installation

1. Download the latest **`GOD-Tweaker.zip`** from the [Releases](https://github.com/fusagein/GOD-Tweaker/releases/latest) page.
2. Open Chrome and navigate to `chrome://extensions`.
3. Enable **Developer mode** (top right).
4. Drag and drop **`GOD-Tweaker.zip`** directly onto the extensions page.

---

## 🖱️ Controls

- **Right-click** anywhere on the New Tab page → click **Settings** to slide open the settings drawer.
- Switch between vertical category tabs on the right: `Style`, `New Tab`, `Layout`, `Links`, `Effects`, `Bypass`, `Backup`.

---

## 🔒 Privacy

All settings and wallpapers stay locally in your browser (`chrome.storage` and `IndexedDB`). No tracking, no analytics, and no external font/script requests.
