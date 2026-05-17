import { INTERRUPTION_PAGE_PATH, STORAGE_KEYS } from "./utils/constants.js";
import { applyAnalyticsEvent } from "./utils/analytics.js";
import { ensureDefaults, getAnalytics, getSettings, setAnalytics } from "./utils/storage.js";
import { createTab, removeTab, updateTab } from "./utils/tabs.js";

const INCOGNITO_WINDOW_STATE_KEY = "aware.incognitoWindowIntro.v1";

function runtimeUrl(path) {
  return chrome.runtime.getURL(path);
}

function isExtensionUrl(url = "") {
  return url.startsWith(`chrome-extension://${chrome.runtime.id}/`);
}

function getTabUrl(tab) {
  return tab?.pendingUrl || tab?.url || "";
}

async function isIncognitoAllowed() {
  return new Promise((resolve) => {
    chrome.extension.isAllowedIncognitoAccess((allowed) => resolve(Boolean(allowed)));
  });
}

async function getIncognitoWindowState() {
  const data = await chrome.storage.local.get([INCOGNITO_WINDOW_STATE_KEY]);
  return data[INCOGNITO_WINDOW_STATE_KEY] || {};
}

async function setIncognitoWindowState(state) {
  await chrome.storage.local.set({ [INCOGNITO_WINDOW_STATE_KEY]: state || {} });
}

async function markInterruptionEvent() {
  const analytics = await getAnalytics();
  await setAnalytics(applyAnalyticsEvent(analytics, "interruption"));
}

async function handleFirstIncognitoTab(tab) {
  if (!tab?.incognito || tab.windowId === undefined) {
    return;
  }

  const incognitoAllowed = await isIncognitoAllowed();
  if (!incognitoAllowed) {
    return;
  }

  const introUrl = `${runtimeUrl(INTERRUPTION_PAGE_PATH)}?intro=1`;
  const tabUrl = getTabUrl(tab);

  if (isExtensionUrl(tabUrl) || tabUrl.startsWith(introUrl)) {
    return;
  }

  const state = await getIncognitoWindowState();
  const windowKey = String(tab.windowId);

  if (state[windowKey]) {
    return;
  }

  state[windowKey] = Date.now();
  await setIncognitoWindowState(state);
  await markInterruptionEvent();

  if (tab.id !== undefined) {
    try {
      const createOptions = {
        windowId: tab.windowId,
        active: true,
        url: introUrl
      };
      if (Number.isInteger(tab.index)) {
        createOptions.index = tab.index;
      }

      const replacementTab = await createTab(createOptions);
      if (replacementTab?.id) {
        await removeTab(tab.id).catch(() => {});
      } else {
        await updateTab(tab.id, { url: introUrl, active: true });
      }
    } catch {
      await updateTab(tab.id, { url: introUrl, active: true }).catch(() => {});
    }
  }
}

chrome.runtime.onInstalled.addListener(async (details) => {
  await ensureDefaults();
  await setIncognitoWindowState({});

  if (details.reason === "install") {
    await createTab({ url: runtimeUrl("pages/welcome.html") });
    await chrome.storage.local.set({
      [STORAGE_KEYS.INSTALL_STATE]: { installedAt: Date.now() }
    });
  }
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureDefaults();
  await setIncognitoWindowState({});
});

chrome.tabs.onCreated.addListener((tab) => {
  handleFirstIncognitoTab(tab).catch(() => {
    // Fail-safe behavior: never crash event listeners.
  });
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  const state = await getIncognitoWindowState();
  const key = String(windowId);
  if (!state[key]) {
    return;
  }
  delete state[key];
  await setIncognitoWindowState(state);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    await ensureDefaults();
    if (!message?.type) {
      sendResponse({ ok: false, error: "Invalid message." });
      return;
    }

    if (message.type === "AWARE_GET_BOOTSTRAP") {
      const [settings, analytics, incognitoAllowed] = await Promise.all([
        getSettings(),
        getAnalytics(),
        isIncognitoAllowed()
      ]);
      sendResponse({ ok: true, settings, analytics, incognitoAllowed });
      return;
    }

    sendResponse({ ok: false, error: "Unsupported message type." });
  })().catch((error) => {
    sendResponse({ ok: false, error: error?.message || "Unexpected background error." });
  });

  return true;
});
