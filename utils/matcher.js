export function normalizeHost(host) {
  return (host || "").trim().toLowerCase().replace(/^www\./, "");
}

export function safeUrlParse(raw) {
  try {
    const url = new URL(raw);
    if (!/^https?:$/i.test(url.protocol)) {
      return null;
    }
    return url;
  } catch {
    return null;
  }
}

export function isRuleMatch(urlString, rule) {
  if (!rule?.enabled || !rule?.pattern) {
    return false;
  }

  const url = safeUrlParse(urlString);
  if (!url) {
    return false;
  }

  const pattern = String(rule.pattern).trim().toLowerCase();
  const host = normalizeHost(url.hostname);
  const href = url.href.toLowerCase();

  switch (rule.type) {
    case "exact":
      return href === pattern;
    case "contains":
      return href.includes(pattern);
    case "domain":
    default:
      return host === pattern || host.endsWith(`.${pattern}`);
  }
}

export function shouldTriggerForUrl(urlString, websiteRules = []) {
  if (!Array.isArray(websiteRules) || websiteRules.length === 0) {
    return false;
  }
  return websiteRules.some((rule) => isRuleMatch(urlString, rule));
}

export function validateRedirectUrl(urlString) {
  const parsed = safeUrlParse(urlString);
  return parsed ? parsed.href : null;
}

