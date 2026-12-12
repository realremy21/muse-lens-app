"use strict";

/* Build 12-18 (Dec 11, 2026): TWO DEFECTS FROM JEREMY'S LIVE
   12-17 TEST, both reproduced before fixing.
   - DEAD TAPS: only the FIRST chunk row of each message
     carried the tap handler / tabindex / role. A message
     longer than the 200-char chunk cap renders as several
     bubble rows; every continuation row was inert. The thread
     opens at the tail, so the part of a long Muse message
     Jeremy actually sees — and taps — is its LAST chunk: dead
     surface. Tonight's real thread: 4 of 10 rows dead. A
     real-coordinate tap harness proved it (first chunk opens
     the sheet, continuation chunk does nothing). The retained
     stub suite never tapped a message row at all, which is
     why no run ever saw it. FIX: EVERY chunk row of every
     message is now a full tap target (tabindex, role, click +
     Enter/Space), all opening the same message's options.
   - NO LIVE ACTIVITY IN CHAT: the header status line exists,
     but Jeremy's phone app also shows Muse's activity in
     the conversation flow, and the chat view showed none.
     FIX: when data carries a non-empty statusText, a small
     activity row (statusText verbatim + a pulsing gold dot
     while busy) renders at the tail of the thread, above the
     build stamp, and re-renders on every 30 s poll. Absent /
     empty statusText renders NOTHING — the truthful-or-absent
     rule is unchanged, no placeholder is back.
   Everything else is exactly as 12-17.
   Build 12-15 (Dec 11, 2026): JEREMY'S FIRST SESSION INSIDE
   THE APP — his words: "make it easy to use, make it pretty,
   and make it what I'm used to." Four fixes + one directive:
   - HEADER CHROME REMOVED: the Latest (download-arrow) and
     Refresh round buttons are gone from the markup. His phone
     app has no such buttons; freshness is the app's job, not
     his (see polling below).
   - STATUS IS TRUTHFUL OR ABSENT: renderStatus shows the line
     under "Muse" ONLY when data.json carries a non-empty
     statusText (his app shows Muse's real activity there —
     "Researching Muse"). No statusText, no line at all. The
     "Here with you" placeholder is deleted everywhere.
   - NAVIGATION IS OBVIOUS: the floating pill nav is bigger,
     its inactive icon dimmer (active state reads at a glance),
     and it rides ABOVE the overlays so it stays visible and
     tappable with the Reader or a sheet open — tapping a tab
     closes the overlay and switches. The Reader gains an
     explicit "‹ Back to Feed" / "‹ Back to chat" button.
   - ALWAYS CURRENT: a 30 s poll (POLL_MS) re-fetches data.json
     and feed.json with no-store + cache-busting, and
     refreshData's version check rides the same cadence, so a
     new build self-updates while the app sits open. No UI.
   - FEED PARITY (hard requirement): the Feed view re-renders
     from every polled feed.json — same stories, same order,
     same content as his phone Feed (same units pipeline) —
     never a stale cached list, no manual refresh. Image
     fields render exactly as before when present.
   Watch-form-factor pass (sizing/glanceability only — his
   phone screenshots still govern look/feel): generous
   pinch-friendly targets (nav buttons 60 px, reader back
   52 px), avatar-first presence, minimal chrome, two-tap
   confirm ritual untouched.
   Build 12-14 (Dec 11, 2026): DECISIONS JOIN THE CONVERSATION.
   Jeremy on 12-13: "Why'd you leave the decision waiting thing
   there? … That's not something I'm used to seeing. I just open
   it up and we have our main conversation flow." He was right:
   the lens still rendered a pending decision as a standalone
   DECISION WAITING card bolted above the thread, and his real
   Muse app has no such element — Muse asks a question as an
   ordinary message in the thread and the tappable options are
   part of that message. So:
   - The standalone decision card is GONE from the markup; no
     decision-shaped element exists outside the message flow,
     and the header status line carries only Muse's activity.
   - A pending decision (data.decisionCard) now renders as a
     normal Muse message bubble at the END of the thread —
     chronologically the newest message — with its options as
     buttons inside the bubble. The thread opens at the tail,
     so the question is what he sees on open, like his app.
   - The plain data.decision summary line is no longer rendered
     anywhere: it duplicated what the thread already says, and
     a decision without options is not actionable on the lens.
   - The two-step confirm mechanic is byte-for-byte the same
     (first tap arms, second tap commits, exactly one POST,
     optimistic confirm + retry queue). Only presentation moved.
   Everything else — presence header, sampled colors, composer
   pill, floating nav, Feed layout, theme engine, self-update,
   tap-to-read, Reader, scroll behavior — is exactly as 12-13.
   Build 12-13 (Dec 11, 2026): STRIP THE EXTRAS, RESTORE MUSE,
   MATCH HIS FEED. Jeremy on 12-12: the lens still missed "your
   usual cute Muse" and had "extra stuff like the time, the
   weather, next decision" bolted on. So:
   - REMOVED from the chat view: the header clock, the weather
     line, and the NEXT UP card. data.json still carries those
     fields (the sync is untouched) — the chat view simply no
     longer renders them. The Clock timer code is gone with the
     display; the in-thread date divider still renders from
     renderThread on every render.
   - PRESENCE HEADER (shared by both tabs, from his Feed-page
     screenshot): Muse's REAL avatar image (avatar.webp — the
     active Muse avatar, cream creature in hoodie + cap)
     centered in a circle over a pill with the name "Muse" and
     the status line. The status machinery is unchanged from
     12-09: data.json statusText/busy when the sync provides
     them, the neutral "Here with you" when no activity is
     known — never a faked activity.
   - FEED matches his Feed page: big "Feed" title; stories on
     the bare page with a small category tile, BOLD headline,
     body whose markdown-link phrases render in the app's blue
     (styled spans, never anchors — a tap can't navigate the
     lens away), a LARGE image under the body when the unit
     carries a stable https image (12-11 rule unchanged), and
     an action row: heart (sends a ❤️ feed reaction through the
     same delivery channel) + Discuss (the existing "Message
     Muse about this" quick replies) at the left, the unit's
     day at the right where his app shows the relative time
     (units carry no timestamp — no fake "6m" is invented), and
     an info button that opens the story in the Reader, where
     the "why this story" line lives. NO prompt pill: the lens
     has no feed-brief line of its own, so no fake prompt box.
   Everything else — theme engine, self-update, two-step
   decision confirm, optimistic send, options sheet, Reader,
   scroll preservation — is exactly as 12-12 had it.
   Build 12-12 (Dec 11, 2026): VISUAL-MATCH REBUILD — no behavior
   change in this file beyond the build tag. Jeremy sent a
   screenshot of his real Muse phone app; the lens CSS/markup
   now match it (tan #857252 Jeremy bubbles, wide #202020 Muse
   bubbles on pure black, #252525 composer pill with '+' and mic
   glyphs, floating #252525 nav pill with a near-black active
   highlight, slim header bar). All 12-11 machinery below —
   theme engine, self-update, feed images, two-step decision
   confirm, optimistic send — is exactly as it was.
   Build 12-11 (Dec 11, 2026): theme adaptation + self-update +
   feed images.
   - THEME: like the Muse phone app, the lens now runs light
     in the day and dark at night. desiredTheme() follows the
     device's prefers-color-scheme when the browser reports one;
     when it reports neither, it falls back to America/Denver
     time of day (light 7:00 AM–7:00 PM). applyTheme() sets
     data-theme on <html>; styles.css holds both palettes as CSS
     variables — the dark palette is the approved pre-12-07 look
     verbatim, light is its phone-app light-mode counterpart.
     Same layout, same components — only colors adapt. The check
     re-runs on every data refresh, on scheme-change events, and
     once a minute, so it flips without a manual reload. The
     index.html bootstrap sets the initial theme before paint.
   - SELF-UPDATE: checkForUpdate() fetches version.json
     (no-store) on every refresh; if the live build differs from
     the running build, the page reloads once with a cache-
     busting ?v= (sessionStorage-guarded against loops), so a
     stale cached copy heals itself instead of silently running
     an old build (Jeremy's glasses showed 12-06M while 12-10
     was live). The bootstrap in index.html runs the same check
     at load. Honest limit: a copy whose cached index.html
     predates the bootstrap never runs any of this — it needs
     one manual reopen/re-add on the glasses.
   - FEED IMAGES: a story card leads with its image when the
     unit carries a stable https "image" URL in feed.json.
     Units without one render exactly as before.
   Build 12-10 (Dec 11, 2026): carbon-copy pass — the layout now
   mirrors the Muse phone app's chat screen (header / thread /
   composer row), same approved palette. What this build adds:
   - Composer row: a "Message Muse…" pill (tap = quick replies
     aimed at the newest message) flanked by round Latest and
     Refresh buttons; weather moves to a slim line under the
     header and the date into the thread as a divider.
   - NEXT UP stacks full-width (no more truncated job titles).
   - Thread scroll position survives re-renders: it sticks to
     the bottom only when Jeremy was already at the bottom.
   - Feed reader gains "Message Muse about this" (quick replies
     with the story as context) — the phone Feed behavior.
   - No per-message sender labels; version tag moves to the
     Feed header.
   Build 12-09 (Dec 11, 2026): Muse-app parity + small-screen
   usability, WITHOUT touching the 12-08 look Jeremy approved.
   What that build added:
   - Bottom tab bar (Chat / Feed) and a Feed view: stories load
     from feed.json next to the app; a pinch on a story opens it
     in the Reader.
   - Messages take focus; ONE pinch on a message opens its
     options: Read (paged Reader), Reply (quick replies), 👍/❤️
     reactions, Jump to latest, Close. Replies and reactions ride
     the same FormSubmit channel as decision answers.
   - Reader (Style A / Pages): one chunk per page, Prev/Next.
   - Header status is data-driven (data.json statusText/busy) so
     the lens reflects what Muse is actually doing.
   - Decision sends are OPTIMISTIC: the second tap confirms on
     screen immediately ("Answer sent to Muse ✓") instead of
     hanging on "Sending…" for the 60–75 s FormSubmit sometimes
     takes. The POST continues in the background; if it fails,
     the answer is kept in a local pending queue and retried on
     the next open/refresh until FormSubmit confirms it — and a
     decision that still can't be delivered is restored to the
     card so it can be answered again. (FormSubmit latency was
     the parked defect from 12-07; the wait is gone, the delivery
     guarantee is kept by the retry queue.)
   Kept exactly as 12-08 had them: the dark palette, the two-step
   decision confirm (first tap arms, second tap sends), and
   sentence-aligned message chunking (cap eased 220 -> 200 chars
   so a chunk fits the lens thread without scrolling). */

/* ============================================================
   Muse Today — data
   ------------------------------------------------------------
   On load (and then on the 30 s poll — build 12-15) the app
   fetches `data.json` from the same directory it is served
   from, with a cache-busting query param, and renders from
   that. Muse updates the glasses by editing data.json in the
   repo — no code redeploy needed. If the fetch fails
   (offline, 404, bad JSON), the app falls back to the built-in
   placeholder MUSE_DATA below (via the localStorage stash, if
   one exists).
   ============================================================ */
const MUSE_DATA = {
  nextJob: {
    title: "Next job — see Muse app",
    detail: "Your next appointment will appear here once live data is wired in"
  },
  decision: "Open decision — see Muse app",
  weather: "Weather summary will appear here once live data is wired in",
  thread: []
};

/* The running build tag. The index.html bootstrap sets
   window.__MUSE_BUILD before this file loads; the literal is
   the fallback if app.js is ever served without it. */
const BUILD = window.__MUSE_BUILD || "12-18";

/* ---------- Build stamp (build 12-16) ----------
   Jeremy, after the 12-06M cache ordeal: "I can no longer see
   the build version that I'm on." A small muted "Build X" label
   now sits at the very end of the chat thread (below the newest
   message — where his eyes land when the thread opens at the
   tail) and at the bottom of the Feed list (below the last
   story). It is a plain label — never a bubble, never in the
   header, no button. The text comes from version.json at
   runtime: checkForUpdate() feeds every fetch through
   updateBuildStamps(), on load and on every 30 s poll, so a
   future build shows its own number with no markup change.
   The running BUILD is only the fallback until the first
   version.json fetch lands. */
let stampBuild = BUILD;

function buildStampElement() {
  const el = document.createElement("div");
  el.className = "build-stamp";
  el.textContent = "Build " + stampBuild;
  return el;
}

function updateBuildStamps(build) {
  if (typeof build !== "string" || !build) {
    return;
  }
  stampBuild = build;
  document.querySelectorAll(".build-stamp").forEach(function (el) {
    el.textContent = "Build " + build;
  });
}

/* ---------- Live activity row (build 12-18) ----------
   Jeremy's phone app shows what Muse is doing IN the
   conversation, not only under the avatar. When data.json
   carries a non-empty statusText, the chat thread's tail
   carries the same line: the statusText VERBATIM, a small dot
   that pulses gold while busy is true (the header dot's
   language — gold = working, green = resting), muted text,
   Muse-side alignment. When statusText is absent or empty
   this returns null and NOTHING renders — truthful or absent
   (build 12-15), no placeholder. renderThread rebuilds it on
   every render, so the 30 s poll keeps it current with no
   reload, and 12-17's last-good retention means a failed poll
   leaves the row (and the thread) untouched. */
function buildActivityRow(data) {
  if (!data || typeof data.statusText !== "string" || data.statusText.trim() === "") {
    return null;
  }
  const row = document.createElement("div");
  row.className = "activity-row" + (data.busy === true ? " busy" : "");
  const dot = document.createElement("span");
  dot.className = "activity-dot";
  dot.setAttribute("aria-hidden", "true");
  row.appendChild(dot);
  const text = document.createElement("span");
  text.className = "activity-text";
  text.textContent = data.statusText;
  row.appendChild(text);
  return row;
}

/* ---------- Theme (build 12-11) ----------
   Mirror the Muse phone app: light in the day, dark at night.
   The device's own scheme wins when the browser reports one;
   otherwise America/Denver time of day decides (light
   7:00 AM–7:00 PM). applyTheme() only writes data-theme when it
   actually changes, and it re-runs on refresh, on scheme-change
   events, and once a minute — the flip needs no reload. */
function desiredTheme() {
  try {
    if (window.matchMedia) {
      if (window.matchMedia("(prefers-color-scheme: light)").matches) {
        return "light";
      }
      if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
    }
  } catch (e) {
    /* fall through to the time-of-day fallback */
  }
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Denver",
      hour: "numeric",
      hour12: false
    }).formatToParts(new Date());
    for (const part of parts) {
      if (part.type === "hour") {
        const hour = parseInt(part.value, 10) % 24;
        return hour >= 7 && hour < 19 ? "light" : "dark";
      }
    }
  } catch (e) {
    /* fall through to dark */
  }
  return "dark";
}

function applyTheme() {
  const theme = desiredTheme();
  if (document.documentElement.getAttribute("data-theme") !== theme) {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

try {
  ["light", "dark"].forEach(function (scheme) {
    const mq = window.matchMedia("(prefers-color-scheme: " + scheme + ")");
    if (mq.addEventListener) {
      mq.addEventListener("change", applyTheme);
    } else if (mq.addListener) {
      mq.addListener(applyTheme);
    }
  });
} catch (e) {
  /* no scheme events — the minute timer below still applies */
}
setInterval(applyTheme, 60000);

/* ---------- Self-update (build 12-11) ----------
   Ask version.json (never cached) whether a newer build is
   live; if so, reload once toward it with a cache-busting ?v=.
   The sessionStorage guard + the ?v= check keep it to a single
   reload per target build — never a loop. The index.html
   bootstrap runs the same check at load; this copy catches a
   build published while the app sits open. */
async function checkForUpdate() {
  try {
    const response = await fetch("version.json?ts=" + Date.now(), { cache: "no-store" });
    if (!response.ok) {
      return;
    }
    const live = await response.json();
    /* Build stamp (12-16): whatever version.json says is what
       the end-of-thread / end-of-Feed labels show. */
    updateBuildStamps(live && live.build);
    if (!live || !live.build || live.build === BUILD) {
      return;
    }
    const key = "museLensReloadedFor";
    try {
      if (sessionStorage.getItem(key) === live.build) {
        return;
      }
      sessionStorage.setItem(key, live.build);
    } catch (e) {
      /* storage unavailable — the ?v= check below still guards */
    }
    const url = new URL(location.href);
    if (url.searchParams.get("v") === live.build) {
      return;
    }
    url.searchParams.set("v", live.build);
    location.replace(url.toString());
  } catch (e) {
    /* offline or unparseable — stay on the running build */
  }
}

/* The data currently on screen. Starts as the fallback chain;
   refreshData() replaces it with the fetched data.json copy. */
let currentData = null;

/* ---------- Sending answers / replies / reactions ----------
   Everything Jeremy sends from the lens travels back to Muse
   by email: the app POSTs to FormSubmit's AJAX endpoint (alias
   form — the random string stands in for Muse's own Muse Mail
   address, jeremy-runnels-muse@muse.ai, so the address itself
   never appears in this public page). FormSubmit emails each
   submission to that inbox; Muse reads it in the inbox sweep
   and acts on it. The answered decision's id is kept in
   localStorage so the app shows the answered state on reopen
   instead of asking again; undelivered submissions wait in the
   pending queue (PENDING_KEY) and are retried automatically. */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/b83bdf5c6b54387c997c127c44648683";
const ANSWERED_KEY = "museTodayAnsweredDecision";
const PENDING_KEY = "museTodayPendingSends";

/* Payload validation (build 12-17 fix). A payload is usable
   when it is an object carrying a thread ARRAY. Everything
   else is optional: nextJob / weather may be absent, and
   `decision` may be an EMPTY STRING — that is the sync's
   normal "no decision pending" state, and a missing or null
   decisionCard is equally valid (the decision bubble simply
   does not render). The old gate required `decision` to be
   TRUTHY, so every real payload with no pending decision was
   rejected as invalid and the app fell back to the
   placeholder's empty thread — the empty-lens bug Jeremy hit
   on Dec 11, 2026 (build stamp visible, zero messages). The
   stub harness fixtures always carried a non-empty decision
   string, which is why no harness run ever saw it. */
function isValidData(parsed) {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return false;
  }
  if (!Array.isArray(parsed.thread)) {
    return false;
  }
  if (parsed.nextJob != null && typeof parsed.nextJob !== "object") {
    return false;
  }
  if (parsed.decision != null && typeof parsed.decision !== "string") {
    return false;
  }
  if (parsed.weather != null && typeof parsed.weather !== "string") {
    return false;
  }
  return true;
}

/* Stash the last good payload so a later cold open (or a
   failed fetch) can show real content instead of the
   placeholder. */
function stashData(data) {
  try {
    localStorage.setItem("museTodayData", JSON.stringify(data));
  } catch (e) {
    /* storage full/blocked — the in-memory copy still works */
  }
}

/* Fallback chain: a localStorage stash if present, else the
   built-in placeholder object. */
function loadData() {
  try {
    const raw = localStorage.getItem("museTodayData");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValidData(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    /* fall through to the built-in placeholder data */
  }
  return MUSE_DATA;
}

/* Fetch the live data.json sitting next to this page. Returns a
   validated data object, or null if anything goes wrong. */
async function fetchLiveData() {
  try {
    const response = await fetch("data.json?ts=" + Date.now(), { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const parsed = await response.json();
    if (isValidData(parsed)) {
      return parsed;
    }
  } catch (e) {
    /* fall through — caller uses the fallback chain */
  }
  return null;
}

/* Refresh the on-screen data: live data.json first; if the
   fetch fails, the last good content stays on screen (the
   placeholder is only for a cold open with no stash). Runs on
   load and on the 30 s poll (build 12-15 — the Refresh button
   is gone; freshness is automatic). Also gives the
   pending-send queue another delivery attempt. */
async function refreshData() {
  applyTheme();
  checkForUpdate();
  const live = await fetchLiveData();
  if (live) {
    currentData = live;
    stashData(live);
  } else if (!currentData) {
    currentData = loadData();
  }
  /* Build 12-17 hardening: a failed or unparseable fetch NEVER
     blanks or downgrades the screen — whatever is already
     showing stays up, and only a cold open falls back to the
     stash / placeholder chain. */
  renderDashboard();
  flushPending();
}

/* ---------- Always current (build 12-15) ----------
   Jeremy's rule: the lens is always in sync with what his
   phone app shows — never a stale screen he has to refresh by
   hand. Every POLL_MS the app re-fetches data.json and
   feed.json with no-store + a cache-busting query (see
   fetchLiveData / fetchFeed), and refreshData's version.json
   check rides the same tick, so a newly published build
   self-updates while the app sits open. There is NO visible
   UI for any of this. While the app is hidden the tick is
   skipped — the visibilitychange handler below already
   refreshes the moment it comes back to the front. */
const POLL_MS = 30000;
setInterval(function () {
  if (document.hidden) {
    return;
  }
  refreshData();
  refreshFeed();
}, POLL_MS);

/* ---------- Submission delivery (optimistic + retry queue) ---------- */

/* One POST attempt to the form endpoint. Resolves true only when
   FormSubmit confirms success. A 20 s ceiling keeps a hung
   request from dangling forever — a timeout counts as "not
   confirmed" and the payload stays queued for retry. */
async function postSubmission(body) {
  let controller = null;
  let timer = null;
  try {
    if (typeof AbortController !== "undefined") {
      controller = new AbortController();
      timer = setTimeout(function () { controller.abort(); }, 20000);
    }
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(body),
      signal: controller ? controller.signal : undefined
    });
    if (response.ok) {
      const result = await response.json().catch(function () { return null; });
      return !!(result && (result.success === true || result.success === "true"));
    }
  } catch (e) {
    /* network error / timeout — not confirmed */
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
  return false;
}

function readPending() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function writePending(list) {
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  } catch (e) {
    /* storage unavailable — the on-screen state still stands */
  }
}

function queuePending(body) {
  const list = readPending();
  list.push(body);
  writePending(list);
}

/* Send now; if FormSubmit doesn't confirm, queue for retry.
   The caller has already updated the UI optimistically. */
function deliver(body) {
  postSubmission(body).then(function (ok) {
    if (!ok) {
      queuePending(body);
    }
  });
}

/* Retry everything still queued. A decision answer that fails
   its retry is un-answered on screen (the decision bubble asks
   again, with a "couldn't send" note) so Jeremy can answer it
   again — nothing is ever silently lost. */
let flushing = false;
async function flushPending() {
  if (flushing) {
    return;
  }
  const list = readPending();
  if (!list.length) {
    return;
  }
  flushing = true;
  const remaining = [];
  for (const body of list) {
    const ok = await postSubmission(body);
    if (!ok) {
      remaining.push(body);
      if (body && body.decision_id) {
        restoreFailedDecision(body.decision_id);
      }
    }
  }
  writePending(remaining);
  flushing = false;
}

/* Undo the optimistic answered state for one decision after a
   failed retry, so its bubble asks again. */
function restoreFailedDecision(decisionId) {
  try {
    const raw = localStorage.getItem(ANSWERED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.id === decisionId) {
        localStorage.removeItem(ANSWERED_KEY);
        sendFailedNote = true;
        renderDashboard();
      }
    }
  } catch (e) {
    /* nothing to restore */
  }
}

/* Set when a queued decision answer failed delivery; the
   decision bubble shows the note once so he knows to answer
   again. */
let sendFailedNote = false;

/* ---------- Rendering ---------- */

function renderDashboard() {
  const versionEl = document.getElementById("versionTag");
  if (versionEl) {
    versionEl.textContent = BUILD;
  }
  const data = currentData || loadData();
  /* Build 12-13: data.nextJob and data.weather are no longer
     rendered anywhere (NEXT UP card and weather line removed
     at Jeremy's word). The fields still arrive in data.json —
     the sync is untouched — they just don't bolt extra chrome
     onto his chat view.
     Build 12-14: no separate decision render either — the
     thread render appends the pending decision as a bubble at
     the end of the thread (see buildDecisionRow). */
  renderStatus(data);
  renderThread(data.thread, data);
}

/* Header status — TRUTHFUL OR ABSENT (build 12-15). Jeremy's
   real app shows Muse's actual live activity under the name
   ("Researching Muse"); a placeholder like the old "Here
   with you" is not anything his app would say, so it is gone.
   The line renders ONLY when data.json carries a non-empty
   statusText; otherwise the whole line (dot included) is
   hidden and the pill carries the name alone. busy=true turns
   the dot gold while Muse is working, green when the status
   is a resting one. */
function renderStatus(data) {
  const line = document.getElementById("statusLine");
  const textEl = document.getElementById("statusText");
  const has = typeof data.statusText === "string" && data.statusText.trim() !== "";
  if (line) {
    line.hidden = !has;
  }
  if (textEl) {
    textEl.textContent = has ? data.statusText : "";
  }
  const dot = document.getElementById("statusDot");
  if (dot) {
    dot.classList.toggle("busy", has && data.busy === true);
  }
}

/* The option currently ARMED (selected by a first tap) in the
   decision bubble, or null. Arming never sends anything — only
   a second tap on the same option commits. Reset on every
   render so a refresh can never leave a stale arm behind. */
let armedOption = null;

/* Build ONE thread row for the pending decision, or return
   null when there is nothing to ask. Build 12-14: the decision
   is NOT a separate card above the thread anymore — Jeremy's
   real Muse app has no "decision waiting" element; Muse asks
   a question as an ordinary message in the thread and the
   options are part of that message. So the decision renders
   here as a normal Muse message row (the same charcoal
   bubble as any Muse message) at the END of the thread, where
   the question sits chronologically, with its option buttons
   inside the bubble. renderThread appends it after the last
   message, and the thread opens at the tail — the question is
   what he sees on open, exactly like his app.

   Interactive only when data.decisionCard is present (question
   + up to 3 option buttons). The plain data.decision summary
   line is no longer rendered anywhere: it duplicated what the
   thread already says, and a decision without options is not
   actionable on the lens. Absence of the field must never
   break the dashboard.

   TWO-STEP CONFIRM (build 12-07, Jeremy's directive Dec 11,
   2026 — mechanic unchanged in 12-14): a single tap on an
   option only arms it — the button fills with Jeremy's tan and
   the status line names what a second tap will send. A second
   tap on that same option sends the answer. Tapping a
   different option moves the arm. No single tap, and no focus
   landing on a button, can ever submit an answer. */
function buildDecisionRow(data) {
  armedOption = null;

  const card = data.decisionCard;
  const valid = card && typeof card.id === "string" && typeof card.question === "string" &&
    Array.isArray(card.options) && card.options.length > 0;
  if (!valid) {
    return null;
  }

  const row = document.createElement("div");
  row.className = "msg-row msg-muse msg-decision";

  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";

  const questionEl = document.createElement("div");
  questionEl.className = "decision-question";
  questionEl.textContent = card.question;
  bubble.appendChild(questionEl);

  if (typeof card.note === "string" && card.note) {
    const noteEl = document.createElement("div");
    noteEl.className = "decision-note";
    noteEl.textContent = card.note;
    bubble.appendChild(noteEl);
  }

  const optionsEl = document.createElement("div");
  optionsEl.className = "decision-options";
  optionsEl.id = "decisionOptions";
  bubble.appendChild(optionsEl);

  const hintEl = document.createElement("div");
  hintEl.className = "decision-hint";
  hintEl.id = "decisionHint";
  bubble.appendChild(hintEl);

  const statusEl = document.createElement("div");
  statusEl.className = "decision-status";
  statusEl.id = "decisionStatus";
  statusEl.setAttribute("role", "status");
  bubble.appendChild(statusEl);

  row.appendChild(bubble);

  /* Already answered this decision (from a previous open)? The
     bubble stays in the flow with the outcome noted under the
     question, instead of asking again. */
  let answered = null;
  try {
    const raw = localStorage.getItem(ANSWERED_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.id === card.id) {
        answered = parsed;
      }
    }
  } catch (e) {
    /* no stored answer — fall through to the buttons */
  }
  if (answered) {
    statusEl.textContent = "Answer sent to Muse: " + answered.option;
    return row;
  }

  hintEl.textContent = "Tap once to select, again to send.";

  if (sendFailedNote) {
    sendFailedNote = false;
    statusEl.textContent = "Couldn't send last time — tap your answer again";
  }

  card.options.slice(0, 3).forEach(function (option) {
    if (typeof option !== "string") {
      return;
    }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "decision-btn";
    btn.textContent = option;
    btn.addEventListener("click", function () {
      handleOptionTap(card, option, optionsEl, statusEl);
    });
    optionsEl.appendChild(btn);
  });

  return row;
}

/* One tap on a decision option. First tap arms the option (and
   disarms any other); a tap on the already-armed option is the
   deliberate confirm and submits. */
function handleOptionTap(card, option, optionsEl, statusEl) {
  if (armedOption !== option) {
    armedOption = option;
    optionsEl.querySelectorAll("button").forEach(function (b) {
      b.classList.toggle("armed", b.textContent === option);
    });
    if (statusEl) {
      statusEl.textContent = "Selected: " + option + " — tap it again to send";
    }
    return;
  }
  submitAnswer(card, option);
}

/* Confirm a decision answer. OPTIMISTIC (build 12-09): the
   confirmation shows the moment he confirms — no "Sending…"
   wait — and the POST runs in the background via deliver(),
   which queues a retry if FormSubmit doesn't confirm. */
function submitAnswer(card, option) {
  const optionsEl = document.getElementById("decisionOptions");
  const statusEl = document.getElementById("decisionStatus");
  try {
    localStorage.setItem(ANSWERED_KEY, JSON.stringify({
      id: card.id,
      option: option,
      at: new Date().toISOString()
    }));
  } catch (e) {
    /* storage unavailable — the confirmation below still shows */
  }
  if (optionsEl) {
    optionsEl.textContent = "";
  }
  const hintEl = document.getElementById("decisionHint");
  if (hintEl) {
    hintEl.textContent = "";
  }
  armedOption = null;
  if (statusEl) {
    statusEl.textContent = "Answer sent to Muse ✓";
  }
  deliver({
    _subject: "Muse Today decision answer — " + card.id,
    _template: "table",
    decision_id: card.id,
    question: card.question,
    answer: option,
    answered_at: new Date().toISOString()
  });
}

/* Split one long message into readable chunks for the small
   display (build 12-07). Boundaries are clean: chunks break at
   sentence ends first; a single sentence longer than the cap is
   split at a comma, then at a space — never mid-word. Short
   messages come back as a single chunk, unchanged. */
const CHUNK_MAX = 200;
function splitMessage(text) {
  if (text.length <= CHUNK_MAX) {
    return [text];
  }
  const sentences = text.match(/[^.!?]+[.!?]+["']?\s*|[^.!?]+$/g) || [text];
  const chunks = [];
  let current = "";
  sentences.forEach(function (sentence) {
    let s = sentence;
    while (s.length > CHUNK_MAX) {
      let cut = s.lastIndexOf(", ", CHUNK_MAX);
      if (cut < CHUNK_MAX * 0.4) {
        cut = s.lastIndexOf(" ", CHUNK_MAX);
      }
      if (cut <= 0) {
        cut = CHUNK_MAX;
      }
      if (current) {
        chunks.push(current);
        current = "";
      }
      chunks.push(s.slice(0, cut + (s[cut] === "," ? 1 : 0)).trim());
      s = s.slice(cut + 1).trim();
    }
    if ((current + " " + s).trim().length <= CHUNK_MAX) {
      current = (current + " " + s).trim();
    } else {
      if (current) {
        chunks.push(current);
      }
      current = s.trim();
    }
  });
  if (current) {
    chunks.push(current);
  }
  return chunks.filter(function (c) { return c.length > 0; });
}

/* Message thread — chat-style bubbles. Muse left, Jeremy right,
   each with a small time label. Long messages render as a run of
   chunk bubbles (a "CONTINUED" tick on chunks after the first,
   the time on the last) so they read in small pieces. No sender
   labels (build 12-10): like the phone app, alignment + color
   say who is speaking. EVERY row of a message takes focus;
   one pinch on any of its bubbles opens that message's
   options (Read / Reply / react / Latest) — build 12-18:
   through 12-17 only the first chunk row was live, which
   made the tail of every long message untappable. The date
   sits at the top of the well as a divider, like the phone
   app.
   SCROLL (build 12-10): a re-render preserves Jeremy's reading
   position — it sticks to the bottom only when he was already
   at/near the bottom (or on first render). A refresh must never
   yank him away from a message he scrolled up to read.
   DECISION (build 12-14): when data carries a pending
   decisionCard, its bubble is appended after the last message
   — chronologically the newest thing in the conversation — so
   opening at the tail puts the question on screen, like his
   app. There is no decision element anywhere outside this list.
   Missing/empty thread renders an empty list so older data.json
   copies never break the dashboard. */
function renderThread(thread, data) {
  const list = document.getElementById("threadList");
  if (!list) {
    return;
  }
  const prevTop = list.scrollTop;
  const prevMax = list.scrollHeight - list.clientHeight;
  const wasAtBottom = prevMax <= 0 || prevMax - prevTop < 40;
  list.textContent = "";

  const divider = document.createElement("div");
  divider.className = "date-divider";
  divider.textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  list.appendChild(divider);

  if (!Array.isArray(thread)) {
    list.appendChild(buildStampElement());
    return;
  }
  thread.forEach(function (msg) {
    if (!msg || typeof msg.text !== "string") {
      return;
    }
    const fromJeremy = msg.from === "jeremy";
    const chunks = splitMessage(msg.text);
    chunks.forEach(function (chunk, idx) {
      const row = document.createElement("div");
      row.className = "msg-row " + (fromJeremy ? "msg-jeremy" : "msg-muse") +
        (idx > 0 ? " msg-cont" : "");

      /* EVERY chunk row is a tap target (build 12-18 fix).
         Through 12-17 only the idx===0 row carried the
         handler / tabindex / role, so every continuation
         bubble of a long message was dead surface — and the
         thread opens at the tail, where the visible part of
         a long message IS its last chunk. Jeremy, live on
         12-17: "clicking on the messages doesn't really do
         anything." Now any bubble of the message — first,
         middle, or last chunk — opens that message's
         options, by tap (click) or by focus + pinch
         (Enter/Space). Temple taps are imprecise, so the
         whole bubble is the target, never a corner of it. */
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.setAttribute("aria-label",
        (fromJeremy ? "Your message" : "Message from Muse") +
        " — pinch for options");
      row.addEventListener("click", function () {
        openMessageOptions(msg, row);
      });
      row.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openMessageOptions(msg, row);
        }
      });

      if (idx > 0 && !fromJeremy) {
        const mark = document.createElement("div");
        mark.className = "msg-cont-mark";
        mark.textContent = "CONTINUED";
        row.appendChild(mark);
      }

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble";
      bubble.textContent = chunk;
      row.appendChild(bubble);

      if (idx === chunks.length - 1 && msg.time) {
        const time = document.createElement("div");
        time.className = "msg-time";
        time.textContent = msg.time;
        row.appendChild(time);
      }

      list.appendChild(row);
    });
  });

  /* The pending decision, as the newest Muse bubble in the
     flow (build 12-14). Appended before the scroll settle so
     the tail position includes it. */
  if (data) {
    const decisionRow = buildDecisionRow(data);
    if (decisionRow) {
      list.appendChild(decisionRow);
    }
  }

  /* Live activity (build 12-18): Muse's current activity at
     the tail of the thread, above the build stamp — the same
     statusText the header line shows, rendered in the flow
     like his phone app. Null (nothing appended) when the data
     carries no real statusText. */
  if (data) {
    const activityRow = buildActivityRow(data);
    if (activityRow) {
      list.appendChild(activityRow);
    }
  }

  /* Build stamp (12-16): the very last thing in the thread,
     below the newest message — a small muted label, not a
     bubble. Appended before the scroll settle so the tail
     position includes it. */
  list.appendChild(buildStampElement());

  /* Stick to the newest message only when he was already there;
     otherwise restore his reading position. */
  if (wasAtBottom) {
    list.scrollTop = list.scrollHeight;
  } else {
    const max = list.scrollHeight - list.clientHeight;
    list.scrollTop = Math.min(prevTop, Math.max(max, 0));
  }
}

/* Jump to the newest message and put focus on it — the dock
   "Latest" button and the sheet's "Jump to latest" both land
   here. In the normal focus flow, never a floating pill. */
function jumpToLatest() {
  const list = document.getElementById("threadList");
  if (!list) {
    return;
  }
  list.scrollTop = list.scrollHeight;
  const rows = list.querySelectorAll(".msg-row[tabindex]");
  const last = rows[rows.length - 1];
  if (last) {
    last.focus();
  }
}

/* ---------- Feed view ---------- */

let feedUnits = null;
let feedLoaded = false;

/* Feed stories live in feed.json next to the app (written from
   the same units the Muse app Feed shows). Optional: if the
   file is missing or empty, the Feed tab shows a quiet note —
   the tab itself is always there, like the phone app. */
async function fetchFeed() {
  try {
    const response = await fetch("feed.json?ts=" + Date.now(), { cache: "no-store" });
    if (!response.ok) {
      return null;
    }
    const parsed = await response.json();
    const units = Array.isArray(parsed) ? parsed : parsed && parsed.units;
    if (Array.isArray(units)) {
      return units.filter(function (u) {
        return u && typeof u.title === "string";
      });
    }
  } catch (e) {
    /* fall through — placeholder renders */
  }
  return null;
}

async function loadFeed() {
  if (!feedLoaded) {
    feedLoaded = true;
    const units = await fetchFeed();
    feedUnits = units || [];
    renderFeed();
  }
}

/* Feed parity (build 12-15, hard requirement): the lens Feed
   IS his phone Feed — same stories, same order, same content,
   from the same units pipeline. Every poll re-fetches
   feed.json (no-store, cache-busted — never a cached copy);
   when the units differ from what's on screen, the list
   re-renders IN THE DELIVERED ORDER with no manual refresh.
   His reading position survives when he is scrolled into the
   list; when he sits at the top, the newest list simply
   replaces the old. Image fields ride along untouched and
   render by the standing https rule in renderFeed. A failed
   fetch keeps the current list — a network blip must never
   blank his Feed. */
async function refreshFeed() {
  const units = await fetchFeed();
  if (units === null) {
    return;
  }
  const changed = JSON.stringify(units) !== JSON.stringify(feedUnits || []);
  feedUnits = units;
  feedLoaded = true;
  if (changed && currentView === "feed" && !readerIsOpen() && !sheetIsOpen()) {
    const list = document.getElementById("feedList");
    const prevTop = list ? list.scrollTop : 0;
    renderFeed();
    if (list) {
      const max = list.scrollHeight - list.clientHeight;
      list.scrollTop = Math.min(prevTop, Math.max(max, 0));
    }
  }
}

/* Render one Feed body into an element, his app's way: plain
   text, with the phrases the unit carries as markdown links
   shown in the app's blue. They are styled SPANS, never real
   anchors — a tap on the lens must never navigate away from
   the app. Bold markdown renders bold; other markdown is
   stripped, matching the Reader's plain-text rule. */
function renderRichBody(el, text) {
  const re = /\[([^\]]+)\]\(([^)]*)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m;
  function plain(segment) {
    const cleaned = segment
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1");
    if (cleaned) {
      el.appendChild(document.createTextNode(cleaned));
    }
  }
  while ((m = re.exec(text)) !== null) {
    plain(text.slice(last, m.index));
    if (m[1] !== undefined) {
      const span = document.createElement("span");
      span.className = "feed-link";
      span.textContent = m[1];
      el.appendChild(span);
    } else if (m[3] !== undefined) {
      const strong = document.createElement("strong");
      strong.textContent = m[3];
      el.appendChild(strong);
    }
    last = m.index + m[0].length;
  }
  plain(text.slice(last));
}

/* Open one story in the Reader (the card tap and the info
   button both land here). The Reader text leads with the
   kicker and the "why this story" line — his app keeps the
   why behind the ⓘ, and so does the lens. */
function openStory(unit, invoker) {
  const bodyText = typeof unit.body === "string" ? unit.body : "";
  const head = [unit.kicker, unit.why]
    .filter(function (s) { return typeof s === "string" && s; })
    .join("\n\n");
  const full = (head ? head + "\n\n" : "") + stripMarkdown(bodyText);
  openReader(unit.title, full || unit.title, invoker, {
    title: unit.title,
    why: typeof unit.why === "string" ? unit.why : ""
  });
}

/* "Discuss" on a story — the existing "Message Muse about
   this" action (build 12-10), now on the card's action row
   like his app: quick replies with the story as context. */
function discussStory(unit, invoker) {
  const pseudoMsg = {
    from: "muse",
    text: ("Feed story: " + unit.title +
      (unit.why ? " — " + unit.why : "")).slice(0, 200)
  };
  openQuickReplies(pseudoMsg, invoker);
}

const HEART_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 20.7C6.4 17 3 13.6 3 9.9 3 7.2 5.1 5 7.8 5c1.7 0 3.3.9 4.2 2.3C12.9 5.9 14.5 5 16.2 5 18.9 5 21 7.2 21 9.9c0 3.7-3.4 7.1-9 10.8z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
const DISCUSS_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const INFO_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="8" r="1.3" fill="currentColor"/></svg>';

function renderFeed() {
  const list = document.getElementById("feedList");
  if (!list) {
    return;
  }
  list.textContent = "";
  if (!feedUnits || !feedUnits.length) {
    const empty = document.createElement("div");
    empty.className = "feed-empty";
    empty.textContent = "Your Feed syncs here from the Muse app — nothing new right now.";
    list.appendChild(empty);
    list.appendChild(buildStampElement());
    return;
  }
  feedUnits.forEach(function (unit) {
    /* The card is a focusable div (not a <button>) because the
       action row carries its own real buttons. One pinch on
       the card body opens the story in the Reader, as before. */
    const card = document.createElement("div");
    card.className = "feed-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Feed story — pinch to read: " + unit.title);
    card.addEventListener("click", function () {
      openStory(unit, card);
    });
    card.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openStory(unit, card);
      }
    });

    /* Headline row: category tile + BOLD headline. */
    const top = document.createElement("div");
    top.className = "feed-top";
    if (typeof unit.category === "string" && unit.category) {
      const icon = document.createElement("div");
      icon.className = "feed-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = unit.category.charAt(0).toUpperCase();
      top.appendChild(icon);
    }
    const title = document.createElement("div");
    title.className = "feed-title";
    title.textContent = unit.title;
    top.appendChild(title);
    card.appendChild(top);

    /* Body — with its link phrases in blue. */
    if (typeof unit.body === "string" && unit.body) {
      const body = document.createElement("div");
      body.className = "feed-body";
      renderRichBody(body, unit.body);
      card.appendChild(body);
    }

    /* Story image (build 12-11 rule, kept): only a stable
       https URL from feed.json renders — never a local path
       or a signed/expiring link. Under the body, large, like
       his Feed. No image field, no <img>. */
    if (typeof unit.image === "string" && unit.image.indexOf("https://") === 0) {
      const img = document.createElement("img");
      img.className = "feed-img";
      img.src = unit.image;
      img.alt = "";
      img.loading = "lazy";
      card.appendChild(img);
    }

    /* Action row: heart + Discuss at the left; the unit's day
       at the right (units carry no timestamp, so no relative
       time is invented); info opens the story in the Reader. */
    const actions = document.createElement("div");
    actions.className = "feed-actions";

    const heart = document.createElement("button");
    heart.type = "button";
    heart.className = "feed-action-btn feed-heart";
    heart.setAttribute("aria-label", "Love this story");
    heart.innerHTML = HEART_SVG;
    heart.addEventListener("click", function (event) {
      event.stopPropagation();
      if (heart.classList.contains("liked")) {
        return;
      }
      heart.classList.add("liked");
      deliver({
        _subject: "Muse Today feed reaction",
        _template: "table",
        type: "feed_reaction",
        reaction: "❤️",
        story: unit.title,
        answered_at: new Date().toISOString()
      });
    });
    actions.appendChild(heart);

    const discuss = document.createElement("button");
    discuss.type = "button";
    discuss.className = "feed-action-btn";
    discuss.setAttribute("aria-label", "Discuss this story with Muse");
    discuss.innerHTML = DISCUSS_SVG + "<span>Discuss</span>";
    discuss.addEventListener("click", function (event) {
      event.stopPropagation();
      discussStory(unit, card);
    });
    actions.appendChild(discuss);

    if (typeof unit.day === "string" && unit.day) {
      const day = document.createElement("span");
      day.className = "feed-day";
      day.textContent = unit.day;
      actions.appendChild(day);
    }

    const info = document.createElement("button");
    info.type = "button";
    info.className = "feed-action-btn";
    info.setAttribute("aria-label", "About this story");
    info.innerHTML = INFO_SVG;
    info.addEventListener("click", function (event) {
      event.stopPropagation();
      openStory(unit, card);
    });
    actions.appendChild(info);

    card.appendChild(actions);
    list.appendChild(card);
  });

  /* Build stamp (12-16): the very last thing in the Feed,
     below the last story — same small muted label as the
     chat thread. */
  list.appendChild(buildStampElement());
}

/* Feed bodies arrive as light markdown from the Feed pipeline;
   the lens reads plain text. */
function stripMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/`([^`]+)`/g, "$1");
}

/* ---------- Views / tab bar ---------- */

let currentView = "chat";

function showView(name, moveFocus) {
  currentView = name;
  const chatView = document.getElementById("chatView");
  const feedView = document.getElementById("feedView");
  const tabChat = document.getElementById("tabChat");
  const tabFeed = document.getElementById("tabFeed");
  if (chatView) chatView.hidden = name !== "chat";
  if (feedView) feedView.hidden = name !== "feed";
  if (tabChat) {
    tabChat.classList.toggle("active", name === "chat");
    tabChat.setAttribute("aria-selected", name === "chat" ? "true" : "false");
  }
  if (tabFeed) {
    tabFeed.classList.toggle("active", name === "feed");
    tabFeed.setAttribute("aria-selected", name === "feed" ? "true" : "false");
  }
  if (name === "feed") {
    loadFeed();
  }
  if (moveFocus) {
    const target = name === "feed"
      ? document.querySelector(".feed-card") || tabFeed
      : document.querySelector(".decision-btn") ||
        document.querySelector(".msg-row[tabindex]") ||
        document.getElementById("composerPill");
    if (target) {
      target.focus();
    }
  }
}

/* ---------- Options sheet ---------- */

let sheetInvoker = null;

/* Generic sheet: a title + a stack of big buttons. Focus moves
   to the first button on open and back to the invoker on close,
   so focus is never lost or trapped. */
function openSheet(title, buttons, invoker) {
  const overlay = document.getElementById("sheetOverlay");
  const titleEl = document.getElementById("sheetTitle");
  const box = document.getElementById("sheetButtons");
  if (!overlay || !titleEl || !box) {
    return;
  }
  sheetInvoker = invoker || document.activeElement;
  titleEl.textContent = title;
  box.textContent = "";
  buttons.forEach(function (spec) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sheet-btn";
    btn.textContent = spec.label;
    btn.addEventListener("click", function () {
      spec.onPick();
    });
    box.appendChild(btn);
  });
  overlay.hidden = false;
  const first = box.querySelector("button");
  if (first) {
    first.focus();
  }
}

function closeSheet() {
  const overlay = document.getElementById("sheetOverlay");
  if (overlay) {
    overlay.hidden = true;
  }
  if (sheetInvoker && document.contains(sheetInvoker)) {
    sheetInvoker.focus();
  }
  sheetInvoker = null;
}

function sheetIsOpen() {
  const overlay = document.getElementById("sheetOverlay");
  return !!(overlay && !overlay.hidden);
}

/* Brief "Sent ✓" inside the sheet, then close — used by quick
   replies and reactions (both optimistic, like decisions). */
function sheetConfirmAndClose(text) {
  const box = document.getElementById("sheetButtons");
  if (box) {
    box.textContent = "";
    const status = document.createElement("div");
    status.className = "sheet-status";
    status.textContent = text;
    box.appendChild(status);
  }
  setTimeout(closeSheet, 900);
}

/* The options for one message — the Muse-app set: Read, Reply,
   reactions, plus Jump to latest (Jeremy's standing rule: jump-
   to-latest lives in every message's options). */
function openMessageOptions(msg, row) {
  const fromJeremy = msg.from === "jeremy";
  const who = fromJeremy ? "You" : "Muse";
  const excerpt = msg.text.length > 60 ? msg.text.slice(0, 60) + "…" : msg.text;
  openSheet(who + (msg.time ? " · " + msg.time : ""), [
    {
      label: "Read",
      onPick: function () {
        closeSheet();
        openReader(who + (msg.time ? " · " + msg.time : ""), msg.text, row);
      }
    },
    {
      label: "Reply",
      onPick: function () {
        openQuickReplies(msg, row);
      }
    },
    {
      label: "👍 React",
      onPick: function () {
        sendReaction("👍", msg);
        sheetConfirmAndClose("Reaction sent to Muse ✓");
      }
    },
    {
      label: "❤️ React",
      onPick: function () {
        sendReaction("❤️", msg);
        sheetConfirmAndClose("Reaction sent to Muse ✓");
      }
    },
    {
      label: "Jump to latest",
      onPick: function () {
        closeSheet();
        jumpToLatest();
      }
    },
    {
      label: "Close",
      onPick: function () {
        closeSheet();
      }
    }
  ], row);
  const titleEl = document.getElementById("sheetTitle");
  if (titleEl) {
    titleEl.textContent = who + (msg.time ? " · " + msg.time : "") + " — " + excerpt;
  }
}

const QUICK_REPLIES = ["Got it", "Yes", "No", "Thanks"];

function openQuickReplies(msg, row) {
  const buttons = QUICK_REPLIES.map(function (reply) {
    return {
      label: "Reply: " + reply,
      onPick: function () {
        deliver({
          _subject: "Muse Today quick reply",
          _template: "table",
          type: "quick_reply",
          reply: reply,
          in_response_to: msg.text.slice(0, 200),
          answered_at: new Date().toISOString()
        });
        sheetConfirmAndClose("Reply sent to Muse ✓");
      }
    };
  });
  buttons.push({
    label: "‹ Back",
    onPick: function () {
      openMessageOptions(msg, row);
    }
  });
  openSheet("Reply to Muse", buttons, row);
}

function sendReaction(reaction, msg) {
  deliver({
    _subject: "Muse Today reaction",
    _template: "table",
    type: "reaction",
    reaction: reaction,
    in_response_to: msg.text.slice(0, 200),
    answered_at: new Date().toISOString()
  });
}

/* ---------- Reader (Style A — Pages) ---------- */

const reader = {
  chunks: [],
  idx: 0,
  invoker: null,
  replyContext: null
};

/* replyContext (build 12-10): when the reader was opened from a
   Feed story, it carries {title, why} and the reader shows a
   "Message Muse about this" button — the phone Feed behavior.
   Message readers pass no context and never show the button. */
function openReader(title, text, invoker, replyContext) {
  const overlay = document.getElementById("readerOverlay");
  if (!overlay) {
    return;
  }
  reader.chunks = splitMessage(text);
  if (!reader.chunks.length) {
    reader.chunks = [text];
  }
  reader.idx = 0;
  reader.invoker = invoker || document.activeElement;
  reader.replyContext = replyContext || null;
  /* The way out, named (build 12-15): a Feed story's reader
     says "‹ Back to Feed", a message's says "‹ Back to chat" —
     Jeremy never has to guess how to leave. */
  const backBtn = document.getElementById("readerBack");
  if (backBtn) {
    backBtn.textContent = reader.replyContext ? "‹ Back to Feed" : "‹ Back to chat";
  }
  const replyBtn = document.getElementById("readerReply");
  if (replyBtn) {
    replyBtn.hidden = !reader.replyContext;
  }
  document.getElementById("readerTitle").textContent = title;
  overlay.hidden = false;
  renderReaderPage();
  const next = document.getElementById("readerNext");
  const done = document.getElementById("readerDone");
  if (next && !next.disabled) {
    next.focus();
  } else if (done) {
    done.focus();
  }
}

function renderReaderPage() {
  const textEl = document.getElementById("readerText");
  const pageEl = document.getElementById("readerPage");
  const prev = document.getElementById("readerPrev");
  const next = document.getElementById("readerNext");
  if (textEl) {
    textEl.textContent = reader.chunks[reader.idx] || "";
    textEl.scrollTop = 0;
  }
  if (pageEl) {
    pageEl.textContent = reader.chunks.length > 1
      ? "Page " + (reader.idx + 1) + " of " + reader.chunks.length
      : "";
  }
  if (prev) {
    prev.disabled = reader.idx <= 0;
  }
  if (next) {
    next.disabled = reader.idx >= reader.chunks.length - 1;
  }
}

function closeReader() {
  const overlay = document.getElementById("readerOverlay");
  if (overlay) {
    overlay.hidden = true;
  }
  reader.replyContext = null;
  if (reader.invoker && document.contains(reader.invoker)) {
    reader.invoker.focus();
  }
  reader.invoker = null;
}

function readerIsOpen() {
  const overlay = document.getElementById("readerOverlay");
  return !!(overlay && !overlay.hidden);
}

/* ---------- Clock — REMOVED (build 12-13) ----------
   Jeremy named the header clock as one of the bolted-on
   extras; his app's chat view carries no clock, and neither
   does the lens now. The in-thread date divider (build
   12-10) still renders — renderThread stamps it from the
   current date on every render, so no timer is needed to
   keep it honest. Returning to the app still refreshes. */
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) {
    refreshData();
  }
});

/* ---------- Input ----------
   D-pad (Neural Band / captouch) arrives as arrow-key focus movement;
   a pinch arrives as Enter / click on the focused element.
   The Back gesture (thumb + middle finger, or Escape) closes an
   open sheet or reader first; with nothing open it maps to
   history.back(), as before. */
/* Build 12-15: there are NO header buttons anymore — the
   Latest / Refresh listeners are gone with their buttons.
   Freshness is the 30 s poll's job; jump-to-latest lives in
   every message's options sheet. The tab buttons double as
   the universal way out: the pill nav rides above the
   overlays, and a tab tap closes any open reader/sheet first,
   then switches — Jeremy is never stuck inside a view. */
document.getElementById("tabChat").addEventListener("click", function () {
  if (readerIsOpen()) {
    closeReader();
  }
  if (sheetIsOpen()) {
    closeSheet();
  }
  showView("chat", true);
});
document.getElementById("tabFeed").addEventListener("click", function () {
  if (readerIsOpen()) {
    closeReader();
  }
  if (sheetIsOpen()) {
    closeSheet();
  }
  showView("feed", true);
});
document.getElementById("readerBack").addEventListener("click", function () {
  closeReader();
});
document.getElementById("readerPrev").addEventListener("click", function () {
  if (reader.idx > 0) {
    reader.idx -= 1;
    renderReaderPage();
  }
});
document.getElementById("readerNext").addEventListener("click", function () {
  if (reader.idx < reader.chunks.length - 1) {
    reader.idx += 1;
    renderReaderPage();
    if (reader.idx >= reader.chunks.length - 1) {
      document.getElementById("readerDone").focus();
    }
  }
});
document.getElementById("readerDone").addEventListener("click", function () {
  closeReader();
});
/* "Message Muse about this" (Feed stories only): quick replies
   with the story as the context Muse receives. */
document.getElementById("readerReply").addEventListener("click", function () {
  const ctx = reader.replyContext;
  if (!ctx) {
    return;
  }
  const invoker = reader.invoker;
  closeReader();
  const pseudoMsg = {
    from: "muse",
    text: ("Feed story: " + ctx.title + (ctx.why ? " — " + ctx.why : "")).slice(0, 200)
  };
  openQuickReplies(pseudoMsg, invoker);
});
/* Composer pill: one tap opens quick replies aimed at the
   newest message in the thread — the closest a glasses web app
   gets to the phone composer's reply flow (no keyboard/mic). */
document.getElementById("composerPill").addEventListener("click", function () {
  if (sheetIsOpen() || readerIsOpen()) {
    return;
  }
  const data = currentData || loadData();
  const thread = Array.isArray(data.thread) ? data.thread : [];
  let latest = null;
  for (let i = thread.length - 1; i >= 0; i--) {
    if (thread[i] && typeof thread[i].text === "string") {
      latest = thread[i];
      break;
    }
  }
  openQuickReplies(latest || { from: "muse", text: "" }, this);
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    if (readerIsOpen()) {
      closeReader();
    } else if (sheetIsOpen()) {
      closeSheet();
    } else {
      history.back();
    }
  }
});

/* ---------- Go ---------- */
applyTheme();
renderDashboard();
refreshData().then(function () {
  /* Start focus on the first decision button when one is showing
     (a pinch there only arms it — a second pinch on it sends);
     otherwise on the composer pill. */
  const firstBtn = document.querySelector(".decision-btn");
  if (firstBtn) {
    firstBtn.focus();
  } else {
    document.getElementById("composerPill").focus();
  }
});
