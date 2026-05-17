import {
  DEFAULT_SETTINGS,
  MAX_IMAGE_BYTES,
  PAUSE_MAX_SECONDS,
  PAUSE_MIN_SECONDS,
  STORAGE_KEYS
} from "../utils/constants.js";
import { getSettings, resetSettings, setSettings } from "../utils/storage.js";
import { validateRedirectUrl } from "../utils/matcher.js";

const $ = (selector) => document.querySelector(selector);
const ui = {
  enabled: $("#enabled"),
  pauseSeconds: $("#pauseSeconds"),
  pauseValue: $("#pauseValue"),
  streakTrackingEnabled: $("#streakTrackingEnabled"),
  title: $("#title"),
  description: $("#description"),
  imageUpload: $("#imageUpload"),
  imagePreview: $("#imagePreview"),
  redirectUrl: $("#redirectUrl"),
  liveImage: $("#liveImage"),
  liveTitle: $("#liveTitle"),
  liveDescription: $("#liveDescription"),
  saveBtn: $("#saveBtn"),
  resetBtn: $("#resetBtn"),
  statusText: $("#statusText")
};

let currentSettings = structuredClone(DEFAULT_SETTINGS);

function setStatus(message, isError = false) {
  ui.statusText.textContent = message || "";
  ui.statusText.style.color = isError ? "#ffb5b5" : "#a7f0c0";
}

function renderPauseValue() {
  ui.pauseValue.textContent = `${ui.pauseSeconds.value}s`;
}

function renderPreview() {
  ui.liveTitle.textContent = currentSettings.title;
  ui.liveDescription.textContent = currentSettings.description;
  if (currentSettings.imageDataUrl?.startsWith("data:image/")) {
    ui.liveImage.src = currentSettings.imageDataUrl;
    ui.imagePreview.src = currentSettings.imageDataUrl;
  } else {
    ui.liveImage.src = chrome.runtime.getURL(currentSettings.imageDataUrl || "assets/default-image.svg");
    ui.imagePreview.src = ui.liveImage.src;
  }
}

function syncFormFromState() {
  ui.enabled.checked = Boolean(currentSettings.enabled);
  ui.pauseSeconds.value = String(currentSettings.pauseSeconds);
  ui.streakTrackingEnabled.checked = Boolean(currentSettings.streakTrackingEnabled);
  ui.title.value = currentSettings.title;
  ui.description.value = currentSettings.description;
  ui.redirectUrl.value = currentSettings.redirectUrl;
  renderPauseValue();
  renderPreview();
}

function syncStateFromForm() {
  currentSettings.enabled = ui.enabled.checked;
  currentSettings.pauseSeconds = Math.min(
    PAUSE_MAX_SECONDS,
    Math.max(PAUSE_MIN_SECONDS, Number(ui.pauseSeconds.value || PAUSE_MIN_SECONDS))
  );
  currentSettings.streakTrackingEnabled = ui.streakTrackingEnabled.checked;
  currentSettings.title = ui.title.value.trim();
  currentSettings.description = ui.description.value.trim();
  currentSettings.redirectUrl = ui.redirectUrl.value.trim();
}

async function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Unable to read image file."));
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(file);
  });
}

async function handleImageUpload(file) {
  if (!file) {
    return;
  }
  const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
  if (!allowed.has(file.type)) {
    throw new Error("Unsupported image type.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image is too large. Use a file under 2MB.");
  }
  currentSettings.imageDataUrl = await readFileAsDataUrl(file);
  renderPreview();
}

function bindEvents() {
  ui.pauseSeconds.addEventListener("input", () => {
    renderPauseValue();
    syncStateFromForm();
  });

  [ui.enabled, ui.streakTrackingEnabled, ui.title, ui.description, ui.redirectUrl].forEach((node) => {
    node.addEventListener("input", () => {
      syncStateFromForm();
      renderPreview();
    });
  });

  ui.imageUpload.addEventListener("change", async (event) => {
    try {
      const file = event.target.files?.[0];
      await handleImageUpload(file);
      setStatus("Image updated.");
    } catch (error) {
      setStatus(error.message, true);
    }
  });

  ui.saveBtn.addEventListener("click", async () => {
    try {
      syncStateFromForm();
      if (!currentSettings.title) {
        throw new Error("Title is required.");
      }
      if (!currentSettings.description) {
        throw new Error("Description is required.");
      }
      if (!validateRedirectUrl(currentSettings.redirectUrl)) {
        throw new Error("Redirect URL must be a valid http/https URL.");
      }
      await setSettings(currentSettings);
      setStatus("Settings saved.");
    } catch (error) {
      setStatus(error.message, true);
    }
  });

  ui.resetBtn.addEventListener("click", async () => {
    await resetSettings();
    currentSettings = await getSettings();
    syncFormFromState();
    setStatus("Defaults restored.");
  });
}

async function bootstrap() {
  await chrome.storage.local.get([STORAGE_KEYS.SETTINGS]);
  currentSettings = await getSettings();
  syncFormFromState();
  bindEvents();
}

void bootstrap();
