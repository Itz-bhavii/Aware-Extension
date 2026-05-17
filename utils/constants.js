export const STORAGE_KEYS = Object.freeze({
  SETTINGS: "aware.settings.v1",
  ANALYTICS: "aware.analytics.v1",
  SESSIONS: "aware.sessions.v1",
  INSTALL_STATE: "aware.install.v1"
});

export const INTERRUPTION_PAGE_PATH = "pages/interruption.html";
export const PAUSE_MIN_SECONDS = 5;
export const PAUSE_MAX_SECONDS = 15;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const SESSION_TTL_MS = 5 * 60 * 1000;
export const BYPASS_WINDOW_MS = 20 * 1000;

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  pauseSeconds: 10,
  title: "You are meant for greater things.",
  description:
    "Don't trade a moment of pleasure\nfor a lifetime of regret.",
  redirectUrl: "https://www.notion.so/",
  streakTrackingEnabled: true,
  imageDataUrl: "assets/hero-image.png",
  websiteRules: [
    { id: "social-x", pattern: "x.com", type: "domain", category: "social", enabled: true },
    { id: "video-youtube", pattern: "youtube.com", type: "domain", category: "video", enabled: true }
  ]
});

export const DEFAULT_ANALYTICS = Object.freeze({
  interruptions: 0,
  intentionalExits: 0,
  continues: 0,
  redirects: 0,
  successfulInterruptions: 0,
  dailyStats: {},
  streak: {
    currentDays: 0,
    longestDays: 0,
    lastIntentionalDate: null,
    totalIntentionalDays: 0
  }
});

export const CATEGORIES = Object.freeze([
  "social",
  "video",
  "shopping",
  "news",
  "adult",
  "custom"
]);
