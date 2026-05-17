const $ = (selector) => document.querySelector(selector);

const ui = {
  heroImage: $("#heroImage"),
  titleText: $("#titleText"),
  descriptionText: $("#descriptionText"),
  streakText: $("#streakText"),       // hidden, kept for compat
  streakCard: $("#streakCard"),
  streakNumber: $("#streakNumber"),
  timerText: $("#timerText"),
  timerLabel: $("#timerLabel"),
  breathCircle: $("#breathCircle"),
  continueBtn: $("#continueBtn"),
  closeBtn: $("#closeBtn"),
  redirectBtn: $("#redirectBtn"),
  statusText: $("#statusText")
};

function getQuery() {
  const params = new URLSearchParams(window.location.search);
  return {
    sid: params.get("sid"),
    tabId: Number(params.get("tabId")),
    preview: params.get("preview") === "1",
    intro: params.get("intro") === "1"
  };
}

function setStatus(message) {
  ui.statusText.textContent = message || "";
}

function formatStreak(streak) {
  const current = Number(streak?.currentDays || 0);
  if (!current) {
    return "Start your first intentional day.";
  }
  return `${current} Day${current === 1 ? "" : "s"} of Intentional Decisions`;
}

/** Populates the bottom-row streak card with live data. */
function renderStreakCard(streak) {
  if (!ui.streakCard) return;
  const current = Number(streak?.currentDays || 0);
  ui.streakCard.style.display = "";
  if (ui.streakNumber) ui.streakNumber.textContent = String(current);
}

function setImage(src) {
  if (!src) {
    ui.heroImage.src = "../assets/default-image.svg";
    return;
  }
  if (src.startsWith("data:image/")) {
    ui.heroImage.src = src;
    return;
  }
  ui.heroImage.src = chrome.runtime.getURL(src.replace(/^\//, ""));
}

function lockActions(locked) {
  [ui.continueBtn, ui.closeBtn, ui.redirectBtn].forEach((button) => {
    button.disabled = locked;
  });
}

function startCountdown(seconds, onDone, { lockDuringCountdown = true } = {}) {
  let remaining = Math.max(1, Number(seconds) || 1);
  ui.timerText.textContent = String(remaining);
  ui.breathCircle.classList.add("breathe"); // adds to .ring element — CSS handles animation
  if (lockDuringCountdown) {
    lockActions(true);
  } else {
    lockActions(false);
  }

  const timer = setInterval(() => {
    remaining -= 1;
    ui.timerText.textContent = String(Math.max(remaining, 0));
    if (remaining <= 0) {
      clearInterval(timer);
      ui.breathCircle.classList.remove("breathe");
      ui.timerText.textContent = "✓";
      ui.timerLabel.textContent = "Pause complete. Choose with intention.";
      if (lockDuringCountdown) {
        lockActions(false);
      }
      onDone?.();
    }
  }, 1000);

  return () => clearInterval(timer);
}

async function bootstrap() {
  const query = getQuery();

  if (query.intro) {
    await bootstrapIntroMode();
    return;
  }

  if (!query.sid || !Number.isFinite(query.tabId)) {
    setStatus("Missing interruption session.");
    lockActions(true);
    return;
  }

  const response = await chrome.runtime.sendMessage({
    type: "AWARE_GET_BOOTSTRAP",
    sid: query.sid,
    tabId: query.tabId
  });

  if (!response?.ok) {
    setStatus(response?.error || "Unable to load interruption state.");
    lockActions(true);
    return;
  }

  const { settings, analytics, session, incognitoAllowed } = response;
  if (!incognitoAllowed) {
    setStatus("Allow this extension in Incognito from extension details.");
  } else if (!session) {
    setStatus("This session expired. Reopen your target site.");
    lockActions(true);
    return;
  }

  setImage(settings.imageDataUrl);
  ui.titleText.textContent = settings.title;
  ui.descriptionText.innerHTML = (settings.description || "").replace(/\n/g, "<br>");
  ui.streakText.textContent = formatStreak(analytics?.streak);
  renderStreakCard(analytics?.streak);

  startCountdown(settings.pauseSeconds, () => setStatus(""));

  ui.continueBtn.addEventListener("click", () =>
    performAction("continue", query.sid, query.tabId)
  );
  ui.closeBtn.addEventListener("click", () => performAction("close", query.sid, query.tabId));
  ui.redirectBtn.addEventListener("click", () =>
    performAction("redirect", query.sid, query.tabId)
  );
}

async function performAction(action, sid, tabId) {
  lockActions(true);
  setStatus("Applying your choice...");
  const response = await chrome.runtime.sendMessage({
    type: "AWARE_PERFORM_ACTION",
    action,
    sid,
    tabId
  });

  if (!response?.ok) {
    setStatus(response?.error || "Could not complete action.");
    lockActions(false);
    return;
  }
  setStatus("Done.");
}

async function continueIncognitoSession() {
  return new Promise((resolve) => {
    chrome.tabs.getCurrent((tab) => {
      if (!tab?.id) {
        window.location.href = "about:blank";
        resolve();
        return;
      }
      chrome.tabs.update(tab.id, { url: "about:blank", active: true }, () => {
        if (chrome.runtime.lastError) {
          window.location.href = "about:blank";
        }
        resolve();
      });
    });
  });
}

async function closeCurrentTabInIncognito() {
  return new Promise((resolve) => {
    chrome.tabs.getCurrent((tab) => {
      if (!tab?.id) {
        window.close();
        resolve();
        return;
      }
      chrome.tabs.remove(tab.id, () => {
        window.close();
        resolve();
      });
    });
  });
}

async function exitAwareButStayInIncognito() {
  return new Promise((resolve) => {
    chrome.tabs.getCurrent((tab) => {
      if (!tab?.id) {
        window.location.href = "about:blank";
        resolve();
        return;
      }

      chrome.tabs.update(tab.id, { url: "chrome://newtab/", active: true }, () => {
        if (chrome.runtime.lastError) {
          chrome.tabs.update(tab.id, { url: "about:blank", active: true }, () => resolve());
          return;
        }
        resolve();
      });
    });
  });
}

async function bootstrapIntroMode() {
  const response = await chrome.runtime.sendMessage({ type: "AWARE_GET_BOOTSTRAP" });
  if (!response?.ok) {
    setStatus("Unable to load your settings.");
    return;
  }

  const { settings, analytics, incognitoAllowed } = response;
  if (!incognitoAllowed) {
    setStatus("Allow this extension in Incognito from extension details.");
  }

  setImage(settings.imageDataUrl);
  ui.titleText.textContent = settings.title || "You are meant for greater things.";
  const desc = settings.description || "Don't trade a moment of pleasure\nfor a lifetime of regret.";
  ui.descriptionText.innerHTML = desc.replace(/\n/g, "<br>");
  ui.streakText.textContent = formatStreak(analytics?.streak);
  renderStreakCard(analytics?.streak);

  const stopCountdown = startCountdown(settings.pauseSeconds, () => setStatus(""), {
    lockDuringCountdown: false
  });
  ui.continueBtn.addEventListener("click", async () => {
    stopCountdown();
    lockActions(true);
    setStatus("Continuing your session...");
    await exitAwareButStayInIncognito();
  });
  ui.closeBtn.addEventListener("click", async () => {
    stopCountdown();
    lockActions(true);
    setStatus("Closing tab...");
    await closeCurrentTabInIncognito();
  });
  ui.redirectBtn.addEventListener("click", async () => {
    stopCountdown();
    lockActions(true);
    setStatus("Redirecting to focus page...");
    const redirectUrl = settings.redirectUrl || "https://www.notion.so/";
    window.location.href = redirectUrl;
  });
}

void bootstrap();
