# Jason Zhou

**AI Product Engineering · Developer Tools · Embedded Interfaces**

[github.com/Jasonbroker](https://github.com/Jasonbroker) · [jasonbroker.github.io/tokenhubnow](https://jasonbroker.github.io/tokenhubnow/?lang=en) · [TokenParty](https://github.com/tokenpartyhub)

I build tools for developers working across models and devices. My projects make API costs traceable, bring field observations into an AI workflow and keep a voice reply tied to the right task.

## Selected engineering projects

### [TokenParty Gateway](https://github.com/tokenpartyhub/TokenParty) · TypeScript / Hono / React / SQLite

- Packaged a self-hosted model gateway as an npm CLI. Built a dashboard for provider settings, monthly budgets and request traces across tools.
- Ranked compatible providers by priority and price. Traced upstream retries separately from local budget rejections, even when both returned HTTP 429. [Request flow](https://jasonbroker.github.io/tokenhubnow/?lang=en#gateway-trace-budget) · [Tests](https://github.com/tokenpartyhub/TokenParty/tree/main/packages/proxy/test)

### [Tablet Workbench](https://jasonbroker.github.io/tokenhubnow/?lang=en#workbench) · Android / React Native

- Built an independent T3 Code dashboard for two Macs. Verified concurrent connections, an always-on display and spoken sample prompts on a vivo Pad.
- Bound replies to a host and thread. Tested late transcripts, disconnects and duplicate thread IDs across hosts in 26 simulated scenarios. [Voice flow](https://jasonbroker.github.io/tokenhubnow/?lang=en#workbench-trace-switch) · [Test notes](https://github.com/Jasonbroker/tokenhubnow/blob/main/docs/workbench.md#english)

### [Toki Pocket Assistant](https://tokenpartyhub.github.io/toki-site/?lang=en) · ESP32-S3 / Python / Vosk / MCP

- Paired photo and voice capture with local Mandarin transcription on a Mac. Verified image transfer, 16 kHz audio capture and speech playback on the prototype.
- Connected a live T3 question to the device over USB. Verified that the counter rose from zero to one and cleared after a reply on the Mac. [Hardware and test notes](https://tokenpartyhub.github.io/toki-site/engineering.html?lang=en)

### [T3 Pebble Desk Display](https://github.com/tokenpartyhub/t3-pebble) · Python / Linux / CAD

- Built a read-only monitor for pending tasks. Kept question text and replies out of its 42-byte UDP alert packet. [Alert protocol](https://jasonbroker.github.io/tokenhubnow/?lang=en#pebble-trace-alert)
- Simulated stale-question checks for an optional reply panel and published a parametric enclosure for the touchscreen prototype. [CAD source](https://github.com/tokenpartyhub/t3-pebble/blob/main/case/pebble.py)

### [PD300W Super Charger](https://github.com/Jasonbroker/solis-300w) · Solis / LVGL / RGB565

- Built a 480 × 320 touchscreen dashboard for the LBDZ PD300W to distinguish power at three USB ports from net battery power.
- Released independent firmware v0.3.0 with per-port energy history and charging diagnostics after offline regression tests. [Interactive dashboard](https://jasonbroker.github.io/tokenhubnow/?lang=en#solis)

## Technical skills

TypeScript, JavaScript, React, React Native, Hono, SQLite, Python, ESP32-S3, MCP, LVGL, parametric CAD, Playwright, cross-browser testing and hardware prototyping.
