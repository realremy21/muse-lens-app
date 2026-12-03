# Muse Lens App — Setup Guide

**What this is:** "Muse Today," a Web App for your Meta Ray-Ban Display glasses. It shows a big clock, your next job, the one decision waiting on you, and a one-line weather summary. Web Apps are plain HTML/CSS/JavaScript pages that run right on the glasses' display — Meta's official way for developers to build for these glasses. The app itself is built and sitting in this folder (`index.html`, `styles.css`, `app.js`). The steps below are the parts only you can do, because they happen in the Meta AI app on your phone and on your glasses.

Every step below comes from Meta's official developer documentation and Meta's official GitHub toolkit (sources at the bottom). Anything we could not confirm in Meta's own docs is marked **UNVERIFIED**.

---

## Step 1 — Make sure the glasses and the Meta AI app are up to date

1. Put the glasses on their charger and connect them to Wi-Fi.
2. Open the **Meta AI app** on your iPhone and check for a glasses firmware update and an app update. Install any that are offered.

Web Apps are in **developer preview** and Meta says access is "rolling out over the coming weeks," so current software matters. (Meta's docs pages we checked do not list an exact minimum firmware or app version for Web Apps — treat "keep both updated" as the rule. **UNVERIFIED:** a specific version number.)

## Step 2 — Turn on Developer Mode in the Meta AI app

This is the switch that lets your glasses run Web Apps that aren't in any store. Per Meta's own developer cookbook:

1. Open the **Meta AI app**.
2. Go to **Settings → App Info**.
3. Tap the **App version** number **5 times**. A **Developer Mode** toggle appears.
4. Turn **Developer Mode** on, and tap **Enable** if it asks you to confirm.

Notes from Meta's docs:

- Developer Mode can switch itself **off after a firmware update** — if the app ever disappears, redo this step.
- On some versions of the app, Meta's toolkit docs instead show the toggle under **Settings → (your connected glasses) → Developer Mode**. If you don't find it one way, try the other.

## Step 3 — (Recommended, not required for your own glasses) Create a Wearables Developer Center account

Meta's Wearables Developer Center (wearables.developer.meta.com) is where developer projects get registered. Meta's flow there is: create an account and set up an organization → build with Developer Mode → register your project → share with test users through release channels.

- You do **not** need this account just to put Muse Today on your own glasses — Step 5 below works with Developer Mode alone.
- You **will** need it later if we ever register the app as a formal project or share it with testers, and Meta says publishing submissions will be announced there first. Creating the account takes a few minutes on the website whenever you're ready. Nothing to submit today.

## Step 4 — Muse puts the app on a public web address (Muse's step, not yours)

Meta requires a Web App to be hosted at a **publicly available HTTPS web address** — the glasses load it from that address, not from a file on your phone. Right now the app lives only in this workspace folder, so this is the one step still to do on Muse's side before Step 5 can work. Muse will send you the finished web address (and a QR code) when it's live.

## Step 5 — Add Muse Today to your glasses

Once Muse gives you the web address, per Meta's official toolkit instructions:

1. Open the **Meta AI app** on your iPhone.
2. Go to **Devices → Display Glasses settings**.
3. Go to **App connections → Web apps**.
4. Tap **Add a web app**.
5. Enter the app name (**Muse Today**) and the web address Muse gave you.

**Easier alternative:** Muse can also give you a **QR code**. Scan it with your phone and it deep-links straight into the Meta AI app to add the app — Meta's recommended route.

(Meta's FAQ describes the same flow slightly differently — App Settings → App connections → "Add a Web App" → enter the URL. Different app versions word the menus a little differently; the destination is the same.)

## Step 6 — Use it on the glasses

1. Open **Muse Today** from the glasses' app list.
2. **Move focus:** use the Neural Band gestures (the same ones you use to move around the glasses' menus) — focus moves between controls like a D-pad.
3. **Select:** pinch — that "clicks" the focused item. In this app, the Refresh button starts focused, so a pinch re-loads the dashboard.
4. **Go back / exit:** the Back gesture (thumb + middle finger) leaves the app, same as everywhere else on the glasses.

What's on the screen: the time in big numbers (12-hour, with AM/PM), today's date, your next job with its time and address, the one decision waiting on you, and a one-line weather summary. Right now those three items are sample placeholders — once the app is on your glasses, Muse wires the same screen to your real calendar, decision queue, and weather.

## Live data — how Muse updates what the glasses show

The app no longer has its content baked in. On load (and whenever you tap **Refresh**), `app.js` fetches a small file called **`data.json`** sitting next to the app at the same web address and renders whatever is in it: the next job (title + detail), the one waiting decision, and the weather line. To change what your glasses show, Muse just edits `data.json` in the GitHub repo (`realremy21/muse-lens-app`) and pushes it — GitHub Pages republishes automatically, no code change and no re-adding the app on the glasses. The glasses pick up the new content the next time the app loads or you pinch Refresh. If the fetch ever fails (no connection, file missing), the app quietly falls back to its built-in placeholder text instead of showing a blank screen.

**Privacy rule for data.json:** the app's web address is **public** — anyone with the link can read `data.json`. So it only ever carries light, non-sensitive summaries: no customer names, no street addresses, no prices, no phone numbers. Anything specific stays in the Muse app; the lens just points you there.

## Decision answers — how a tap on the lens reaches Muse

The DECISION WAITING card is interactive when `data.json` carries a `decisionCard`. Jeremy pinches one of the option buttons and the answer travels back like this:

1. **Lens → form endpoint:** `app.js` POSTs the answer (decision id, question, chosen option, timestamp) as JSON to FormSubmit's AJAX endpoint. The endpoint uses FormSubmit's random-string alias for Muse's own Muse Mail address (`jeremy-runnels-muse@muse.ai`), so the address itself never appears in the public page. (Web3Forms was the first choice, but its signup app returned 403 to automated access on Dec 3, 2026, so the FormSubmit fallback was activated instead — same address, activated via the confirmation email FormSubmit sent to the Muse Mail inbox.)
2. **Endpoint → inbox:** FormSubmit emails each submission to the Muse Mail inbox with the subject "Muse Today decision answer — \<decision id\>".
3. **Inbox → action:** Muse reads the answer in the Muse Mail inbox sweep and acts on it like any other answer from Jeremy. The email is a plain submission record — the decision id in it is what ties the answer to the card that was shown.

On the glasses, a successful send shows "Answer sent to Muse ✓" and stores the answered decision id in the app's local storage, so reopening the app shows the answered state instead of asking the same decision again. A failed send shows "Couldn't send — try again" and re-enables the buttons.

**Loading a new decision:** edit `decisionCard` in `data.json` — `{id, question, options (up to 3), note}` — with a **fresh id** every time (a new id is what makes the app ask again instead of showing the previous answered state), then push. GitHub Pages republishes in ~2 minutes; the glasses pick it up on next open or Refresh. To retire a decision without a replacement, remove the `decisionCard` field entirely — the card falls back to the plain `decision` text line.

## If something doesn't work

- **No "Add a web app" option anywhere:** Developer Mode is off (redo Step 2), or the preview rollout hasn't reached your account yet — Meta is still rolling Web Apps out. Waiting and keeping the app updated is the only fix for the second one.
- **App vanished after an update:** firmware updates can turn Developer Mode off. Redo Step 2, then re-open the app.
- **Blank or see-through screen:** that's expected behavior if the page fails to load — black is transparent on this display. Check the phone's connection and that the web address opens in your phone browser.

## What this app can and can't do (from Meta's official Web Apps docs)

**It can use:** the display, Neural Band and temple touch (captouch) input, motion/orientation sensors (accelerometer, gyroscope, compass), your location as provided by your phone, and local storage on the glasses. Text entry, when an app needs it, is by dictation, handwriting, or an on-screen keyboard.

**It cannot:** use the glasses' camera or microphone (Meta's Web Apps documentation lists no camera or microphone access — those are reserved for the separate native-app toolkit), and it cannot have its own wake word. The one voice path Meta offers is WebMCP (developer preview), which lets Meta AI operate features inside an app when you ask Meta AI — that's Meta's assistant and Meta's wake word, not a custom one. **UNVERIFIED:** whether WebMCP will be worth wiring into this app; it's a later decision.

---

### Sources (all Meta)

- Web Apps announcement and build paths — https://developers.meta.com/blog/build-for-display-glasses/
- Wearables FAQ (Web Apps capabilities, Developer Mode, adding a Web App by URL, sharing) — https://developers.meta.com/wearables/faq/
- Web Apps developer documentation (capability list) — https://wearables.developer.meta.com/docs/develop/webapps
- Official Web App toolkit, design constraints, and add-to-glasses steps — https://github.com/meta/meta-wearables-webapp
- Developer Mode steps — https://dev.meta.ai/docs/cookbook/rayban-openclaw
- Wearables Developer Center (account, organization, project registration, release channels) — https://wearables.developer.meta.com
