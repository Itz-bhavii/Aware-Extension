function dateKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function ensureDay(stats, key) {
  if (!stats[key]) {
    stats[key] = {
      interruptions: 0,
      intentionalExits: 0,
      continues: 0,
      redirects: 0,
      successfulInterruptions: 0
    };
  }
}

export function applyAnalyticsEvent(analytics, eventType, now = new Date()) {
  const next = {
    ...analytics,
    dailyStats: { ...(analytics.dailyStats || {}) },
    streak: { ...(analytics.streak || {}) }
  };

  const today = dateKey(now);
  ensureDay(next.dailyStats, today);
  const day = next.dailyStats[today];

  if (eventType === "interruption") {
    next.interruptions += 1;
    day.interruptions += 1;
    return next;
  }

  if (eventType === "continue") {
    next.continues += 1;
    day.continues += 1;
    next.successfulInterruptions += 1;
    day.successfulInterruptions += 1;
    return next;
  }

  if (eventType === "redirect") {
    next.redirects += 1;
    day.redirects += 1;
    next.successfulInterruptions += 1;
    day.successfulInterruptions += 1;
    return next;
  }

  if (eventType === "intentional_exit") {
    next.intentionalExits += 1;
    day.intentionalExits += 1;
    next.successfulInterruptions += 1;
    day.successfulInterruptions += 1;
    return next;
  }

  return next;
}

export function updateStreakForIntentionalDecision(analytics, now = new Date()) {
  const next = {
    ...analytics,
    streak: { ...(analytics.streak || {}) }
  };
  const today = dateKey(now);
  const streak = next.streak;

  if (streak.lastIntentionalDate === today) {
    return next;
  }

  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  if (streak.lastIntentionalDate === yesterday) {
    streak.currentDays += 1;
  } else {
    streak.currentDays = 1;
  }

  streak.longestDays = Math.max(streak.longestDays || 0, streak.currentDays || 0);
  streak.lastIntentionalDate = today;
  streak.totalIntentionalDays = (streak.totalIntentionalDays || 0) + 1;
  return next;
}

