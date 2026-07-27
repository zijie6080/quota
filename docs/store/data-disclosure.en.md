# Data Disclosure (Chrome Web Store)

## Data collected

The extension collects and stores **locally only** the data needed to show quota:

- User settings (per-platform display mode, size, order).
- Manual quota values you enter.
- Current-period estimate counters (event-type counts, cleared at reset).
- API keys you add (last-4 shown; full key used only to call official APIs).

## Data NOT collected

- No chat messages, prompts, or AI responses.
- No file contents or file names.
- No browsing history, cookies, tokens, or Authorization headers.
- No personally identifying information beyond what you type into manual fields.

## How data is used

- Solely to display your AI quota/usage inside AI sites and in the popup.

## Data sharing

- **None sold. None shared.** No analytics, no telemetry, no ads.
- API keys are transmitted only to the corresponding official platform API over
  HTTPS, to fetch your own usage/balance.

## Storage location

- `chrome.storage.local` on your device. No server. No cloud sync.

## Suggested Chrome Web Store data-safety answers

- Does the item collect user data? Yes — stored locally only.
- Is data sold to third parties? No.
- Is data used/transferred for purposes unrelated to the item's core
  functionality? No.
- Is data used/transferred to determine creditworthiness or for lending? No.
- Is data encrypted in transit? Yes (API calls use HTTPS to official endpoints).
- Does the developer receive any user data? No.
