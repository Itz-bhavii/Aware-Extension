import { DEFAULT_ANALYTICS, DEFAULT_SETTINGS, STORAGE_KEYS } from "./constants.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function mergeSettings(raw = {}) {
  const settings = clone(DEFAULT_SETTINGS);
  settings.enabled = raw.enabled ?? settings.enabled;
  settings.pauseSeconds = Number.isFinite(raw.pauseSeconds)
    ? raw.pauseSeconds
    : settings.pauseSeconds;
  settings.title = typeof raw.title === "string" ? raw.title : settings.title;
  settings.description =
    typeof raw.description === "string" ? raw.description : settings.description;
  settings.redirectUrl =
    typeof raw.redirectUrl === "string" ? raw.redirectUrl : settings.redirectUrl;
  settings.streakTrackingEnabled =
    raw.streakTrackingEnabled ?? settings.streakTrackingEnabled;
  settings.imageDataUrl =
    typeof raw.imageDataUrl === "string" && raw.imageDataUrl.trim()
      ? raw.imageDataUrl
      : settings.imageDataUrl;
  settings.websiteRules = Array.isArray(raw.websiteRules)
    ? raw.websiteRules.filter(Boolean)
    : settings.websiteRules;
  return settings;
}

function mergeAnalytics(raw = {}) {
  const analytics = clone(DEFAULT_ANALYTICS);
  return {
    ...analytics,
    ...raw,
    dailyStats: { ...analytics.dailyStats, ...(raw.dailyStats || {}) },
    streak: { ...analytics.streak, ...(raw.streak || {}) }
  };
}

export async function getLocal(keys) {
  return chrome.storage.local.get(keys);
}

export async function setLocal(payload) {
  await chrome.storage.local.set(payload);
}

export async function getSettings() {
  const data = await getLocal([STORAGE_KEYS.SETTINGS]);
  return mergeSettings(data[STORAGE_KEYS.SETTINGS]);
}

export async function setSettings(settings) {
  await setLocal({ [STORAGE_KEYS.SETTINGS]: mergeSettings(settings) });
}

export async function updateSettings(partialSettings) {
  const current = await getSettings();
  const next = mergeSettings({ ...current, ...partialSettings });
  await setSettings(next);
  return next;
}

export async function resetSettings() {
  await setSettings(clone(DEFAULT_SETTINGS));
  return getSettings();
}

export async function getAnalytics() {
  const data = await getLocal([STORAGE_KEYS.ANALYTICS]);
  return mergeAnalytics(data[STORAGE_KEYS.ANALYTICS]);
}

export async function setAnalytics(analytics) {
  await setLocal({ [STORAGE_KEYS.ANALYTICS]: mergeAnalytics(analytics) });
}

export async function getSessions() {
  const data = await getLocal([STORAGE_KEYS.SESSIONS]);
  return data[STORAGE_KEYS.SESSIONS] || {};
}

export async function setSessions(sessions) {
  await setLocal({ [STORAGE_KEYS.SESSIONS]: sessions || {} });
}

export async function ensureDefaults() {
  const data = await getLocal([
    STORAGE_KEYS.SETTINGS,
    STORAGE_KEYS.ANALYTICS,
    STORAGE_KEYS.SESSIONS
  ]);

  const payload = {};
  if (!data[STORAGE_KEYS.SETTINGS]) {
    payload[STORAGE_KEYS.SETTINGS] = clone(DEFAULT_SETTINGS);
  }
  if (!data[STORAGE_KEYS.ANALYTICS]) {
    payload[STORAGE_KEYS.ANALYTICS] = clone(DEFAULT_ANALYTICS);
  }
  if (!data[STORAGE_KEYS.SESSIONS]) {
    payload[STORAGE_KEYS.SESSIONS] = {};
  }

  if (Object.keys(payload).length) {
    await setLocal(payload);
  }
}
