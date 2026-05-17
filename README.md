# Aware

A privacy-first Chrome extension that helps reduce impulsive browsing by introducing a calm, intentional pause in Incognito.

![Open Source](https://img.shields.io/badge/Open%20Source-Yes-1f6feb)
![Manifest V3](https://img.shields.io/badge/Chrome-Manifest%20V3-0ea5e9)
![Privacy First](https://img.shields.io/badge/Privacy-Local%20Only-16a34a)


## Product Preview

<p align="center">
  <img src="./assets/screenshots/home-page.png" alt="Intentional interruption screen" width="850" />
</p>
<p align="center"><em>Intentional interruption screen</em></p>

<p align="center">
  <img src="./assets/screenshots/settings-page.png" alt="Customization settings page" width="850" />
</p>
<p align="center"><em>Customization and behavior settings</em></p>

## Installation Video

![Installation and flow demo](./assets/screenshots/installation.gif)

## Problem

Compulsive browsing is often automatic, not intentional. Aware adds a reflection moment before momentum takes over, helping people make conscious choices without guilt-based design.

## Philosophy

- Awareness over force
- Pause over punishment
- Reflection over restriction
- No shame messaging
- No surveillance

## Features

### Intentional Interruption
- One interruption screen per Incognito window (first tab only)
- Configurable pause timer (5-15 seconds)
- Personalized title, description, and image
- Three choices: **Close Tab**, **Stay Focused (redirect)**, **Continue Anyway**

### Focus Reinforcement
- Custom redirect URL for focus recovery
- Built-in streak tracking and consistency analytics
- Guided breathing-style pause experience

### Privacy by Default
- Local-only storage with `chrome.storage.local`
- No account system
- No analytics uploads
- No external APIs

## How It Works

1. You open a new Incognito window.
2. Aware detects the first Incognito tab and replaces it with the interruption page.
3. You wait through the pause timer and choose an action.
4. Aware records local metrics (interruption, continue, redirect, intentional exit) and updates streaks.

## Installation

1. Download or clone this repository.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select this project folder.
6. Open extension details and enable **Allow in Incognito**.
7. Open **Options** and configure your message, timer, redirect URL, and rules.

## Privacy Policy

Aware is designed to run fully on-device:

- No cloud sync
- No telemetry
- No remote tracking
- No browsing-history export to third parties
- No external data processors

## Permissions

| Permission | Why it is required |
| --- | --- |
| `tabs` | Detect Incognito tab creation and replace the first tab with the interruption page. |
| `storage` | Save user settings, local analytics, and streak history on-device. |
| Incognito access | Required to run interception behavior in Incognito windows. |

## Built With

- Chrome Extensions Manifest V3
- Vanilla JavaScript (ES Modules)
- HTML/CSS
- Chrome Extension APIs (`tabs`, `storage`, runtime messaging)

## Project Structure

```text
/Aware
  manifest.json              # Extension metadata and permissions
  background.js              # Service worker: interception logic + messaging
  /pages
    interruption.html/.css/.js  # Main interruption experience
    options.html/.css/.js       # Settings and live preview
    welcome.html/.css/.js       # First-install onboarding
  /utils
    constants.js             # Defaults, limits, storage keys
    storage.js               # Storage read/write and default hydration
    matcher.js               # URL and matching helpers
    analytics.js             # Local analytics and streak calculations
    tabs.js                  # Safe tab action wrappers
  /assets
    hero-image.png
    logo.png
    /icons
    /screenshots
```
## License

This project is licensed under the MIT License - see [LICENSE](./LICENSE).

## Acknowledgements

Inspired by digital wellness, mindful browsing, and intentional internet-use principles.

## Community

Use GitHub Issues for bug reports, questions, and feature ideas.

---

Choose intentionality over impulse.
