// Telegram Mini App SDK Bridge for Weeknight Table
// Gracefully degrades to a no-op when running in a standard browser / PWA.

const CLOUD_STATE_KEY = "wt_sync_v2";
const CLOUD_PANTRY_KEY = "wt_pantry_v1";

function getRawWebApp() {
  return typeof window !== "undefined" && window.Telegram && window.Telegram.WebApp
    ? window.Telegram.WebApp
    : null;
}

export function isTelegramMiniApp() {
  const tg = getRawWebApp();
  if (!tg) return false;
  return Boolean(tg.initData || (tg.platform && tg.platform !== "unknown"));
}

export function getTelegramUserFirstName() {
  const tg = getRawWebApp();
  return tg?.initDataUnsafe?.user?.first_name || "";
}

function hexToRgba(hex, alpha) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return null;
  let clean = hex.slice(1);
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6) return null;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyTelegramTheme() {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp() || !tg.themeParams) return;

  const p = tg.themeParams;
  const root = document.documentElement;
  root.classList.add("is-telegram");
  const isDark = tg.colorScheme === "dark";
  if (isDark) {
    root.classList.add("tg-dark");
    root.classList.remove("tg-light");
  } else {
    root.classList.add("tg-light");
    root.classList.remove("tg-dark");
  }

  // On iOS Telegram, secondary_bg_color and bg_color can occasionally be identical; preserve crisp card separation
  const bg = p.secondary_bg_color || p.bg_color;
  const surface = p.section_bg_color || (p.bg_color && p.bg_color !== bg ? p.bg_color : null);
  if (bg) root.style.setProperty("--bg", bg);
  if (surface) {
    root.style.setProperty("--surface", surface);
  } else if (bg) {
    root.style.setProperty("--surface", isDark ? "rgba(255, 255, 255, 0.05)" : "#ffffff");
  }
  root.style.setProperty(
    "--surface-subtle",
    isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 20, 0.055)"
  );
  if (p.text_color) root.style.setProperty("--ink", p.text_color);
  if (p.hint_color) root.style.setProperty("--ink-muted", p.hint_color);
  // Use soft translucent borders instead of raw iOS section_separator_color which can look harsh
  root.style.setProperty(
    "--border",
    isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(15, 23, 20, 0.11)"
  );
  root.style.setProperty(
    "--border-strong",
    isDark ? "rgba(255, 255, 255, 0.22)" : "rgba(15, 23, 20, 0.2)"
  );
  if (p.button_color) {
    root.style.setProperty("--primary", p.button_color);
    root.style.setProperty("--primary-hover", p.button_color);
    const soft = hexToRgba(p.button_color, isDark ? 0.2 : 0.13);
    if (soft) root.style.setProperty("--primary-soft", soft);
  }
  if (p.button_text_color) {
    root.style.setProperty("--primary-fg", p.button_text_color);
  }
  if (p.destructive_text_color) {
    root.style.setProperty("--danger", p.destructive_text_color);
  }

  try {
    if (bg) tg.setBackgroundColor(bg);
    if (surface || bg) tg.setHeaderColor(surface || bg);
  } catch (e) {}
}

export function initTelegramMiniApp({ onBack, onDeactivate }) {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp()) return false;

  try {
    tg.ready();
    tg.expand();
  } catch (e) {}

  applyTelegramTheme();

  try {
    tg.onEvent("themeChanged", applyTelegramTheme);
    if (typeof onDeactivate === "function") {
      tg.onEvent("deactivated", onDeactivate);
    }
  } catch (e) {}

  if (tg.BackButton && typeof onBack === "function") {
    try {
      tg.BackButton.onClick(onBack);
    } catch (e) {}
  }

  return true;
}

export function setTelegramBackButton(visible) {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp() || !tg.BackButton) return;
  try {
    if (visible) tg.BackButton.show();
    else tg.BackButton.hide();
  } catch (e) {}
}

let currentMainButtonHandler = null;

export function configureTelegramMainButton({ visible, text, onClick, color }) {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp() || !tg.MainButton) return;

  try {
    if (currentMainButtonHandler) {
      tg.MainButton.offClick(currentMainButtonHandler);
      currentMainButtonHandler = null;
    }

    if (!visible) {
      tg.MainButton.hide();
      return;
    }

    tg.MainButton.setText(text);
    if (color) {
      tg.MainButton.setParams({ color });
    }
    if (typeof onClick === "function") {
      currentMainButtonHandler = onClick;
      tg.MainButton.onClick(currentMainButtonHandler);
    }
    tg.MainButton.show();
  } catch (e) {}
}

export function hapticImpact(style = "light") {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp()) return;
  try {
    tg.HapticFeedback?.impactOccurred(style);
  } catch (e) {}
}

export function hapticSelection() {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp()) return;
  try {
    tg.HapticFeedback?.selectionChanged();
  } catch (e) {}
}

export function hapticNotify(type = "success") {
  const tg = getRawWebApp();
  if (!isTelegramMiniApp()) return;
  try {
    tg.HapticFeedback?.notificationOccurred(type);
  } catch (e) {}
}

export function shareGroceryListToTelegram(text) {
  const tg = getRawWebApp();
  const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(" ")}&text=${encodeURIComponent(text)}`;
  if (isTelegramMiniApp() && typeof tg.openTelegramLink === "function") {
    try {
      tg.openTelegramLink(shareUrl);
      return true;
    } catch (e) {}
  }
  return false;
}

export function hasCloudStorage() {
  const tg = getRawWebApp();
  return Boolean(
    isTelegramMiniApp() &&
      tg.CloudStorage &&
      typeof tg.CloudStorage.setItem === "function" &&
      typeof tg.CloudStorage.getItem === "function" &&
      (typeof tg.isVersionAtLeast !== "function" || tg.isVersionAtLeast("6.9"))
  );
}

function cloudGetJson(key) {
  return new Promise((resolve) => {
    if (!hasCloudStorage()) {
      resolve(null);
      return;
    }
    try {
      getRawWebApp().CloudStorage.getItem(key, (err, value) => {
        if (err || !value) {
          resolve(null);
          return;
        }
        try {
          resolve(JSON.parse(value));
        } catch (e) {
          resolve(null);
        }
      });
    } catch (e) {
      resolve(null);
    }
  });
}

function cloudSetJson(key, obj) {
  return new Promise((resolve) => {
    if (!hasCloudStorage()) {
      resolve(false);
      return;
    }
    try {
      const serialized = JSON.stringify(obj);
      if (serialized.length > 4090) {
        resolve(false);
        return;
      }
      getRawWebApp().CloudStorage.setItem(key, serialized, (err, stored) => {
        resolve(!err && stored !== false);
      });
    } catch (e) {
      resolve(false);
    }
  });
}

// Dedicated, zero-debounce CloudStorage persistence for My Home Pantry
export function loadCloudPantry() {
  return cloudGetJson(CLOUD_PANTRY_KEY);
}

export function saveCloudPantry(pantryPayload) {
  return cloudSetJson(CLOUD_PANTRY_KEY, pantryPayload);
}

export function loadCloudState() {
  return cloudGetJson(CLOUD_STATE_KEY);
}

export function saveCloudState(compactState) {
  return cloudSetJson(CLOUD_STATE_KEY, compactState);
}
