import { BYPASS_WINDOW_MS } from "./constants.js";

const bypassByTab = new Map();

export function markTabBypass(tabId) {
  bypassByTab.set(String(tabId), Date.now() + BYPASS_WINDOW_MS);
}

export function hasActiveBypass(tabId) {
  const key = String(tabId);
  const expiry = bypassByTab.get(key);
  if (!expiry) {
    return false;
  }
  if (Date.now() > expiry) {
    bypassByTab.delete(key);
    return false;
  }
  return true;
}

export function clearBypass(tabId) {
  bypassByTab.delete(String(tabId));
}

export async function updateTab(tabId, updateProperties) {
  return chrome.tabs.update(tabId, updateProperties);
}

export async function removeTab(tabId) {
  return chrome.tabs.remove(tabId);
}

export async function createTab(createProperties) {
  return chrome.tabs.create(createProperties);
}

