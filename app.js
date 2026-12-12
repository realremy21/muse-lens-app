"use strict";

/* Build 12-12 (Dec 11, 2026): VISUAL-MATCH REBUILD — no behavior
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
   On load (and on Refresh) the app fetches `data.json` from the
   same directory it is served from, with a cache-busting query
   param, and renders from that. Muse updates the glasses by
   editing data.json in the repo — no code redeploy needed.
   If the fetch fails (offline, 404, bad JSON), the app falls
   back to the built-in placeholder MUSE_DATA below (via the
   localStorage stash, if one exists).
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
const BUILD = window.__MUSE_BUILD || "12-12";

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

/* Fallback chain: a localStorage stash if present, else the
   built-in placeholder object. */
function loadData() {
  try {
    const raw = localStorage.getItem("museTodayData");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.nextJob && parsed.decision && parsed.weather) {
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
    if (parsed && parsed.nextJob && parsed.decision && parsed.weather) {
      return parsed;
    }
  } catch (e) {
    /* fall through — caller uses the fallback chain */
  }
  return null;
}

/* Refresh the on-screen data: live data.json first, placeholder
   fallback if the fetch fails. Runs on load and on Refresh.
   Also gives the pending-send queue another delivery attempt. */
async function refreshData() {
  applyTheme();
  checkForUpdate();
  const live = await fetchLiveData();
  currentData = live || loadData();
  renderDashboard();
  flushPending();
}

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
   its retry is un-answered on screen (the card comes back with
   a "couldn't send" note) so Jeremy can answer it again —
   nothing is ever silently lost. */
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
   failed retry, so its card asks again. */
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

/* Set when a queued decision answer failed delivery; the card
   shows the note once so he knows to answer again. */
let sendFailedNote = false;

/* ---------- Rendering ---------- */

function renderDashboard() {
  const versionEl = document.getElementById("versionTag");
  if (versionEl) {
    versionEl.textContent = BUILD;
  }
  const data = currentData || loadData();
  document.getElementById("nextTitle").textContent = data.nextJob.title;
  document.getElementById("nextDetail").textContent = data.nextJob.detail;
  document.getElementById("weatherText").textContent = data.weather;
  renderStatus(data);
  renderDecision(data);
  renderThread(data.thread);
}

/* Header status — mirrors what Muse is actually doing, from
   data.json: statusText names it ("Working on your closeouts",
   "All caught up"); busy=true turns the dot gold while Muse is
   working, green when present/idle. Absent fields keep the
   original "Here with you". */
function renderStatus(data) {
  const textEl = document.getElementById("statusText");
  if (textEl && typeof data.statusText === "string" && data.statusText) {
    textEl.textContent = data.statusText;
  }
  const dot = document.getElementById("statusDot");
  if (dot) {
    dot.classList.toggle("busy", data.busy === true);
  }
}

/* The option currently ARMED (selected by a first tap) on the
   decision card, or null. Arming never sends anything — only a
   second tap on the same option commits. Reset on every render
   so a refresh can never leave a stale arm behind. */
let armedOption = null;

/* Decision card — interactive when data.decisionCard is present
   (question + up to 3 option buttons); otherwise the plain
   decision line renders exactly as before. Absence of the field
   must never break the dashboard.

   TWO-STEP CONFIRM (build 12-07, Jeremy's directive Dec 11,
   2026): a single tap on an option only arms it — the button
   fills cream and the status line names what a second tap will
   send. A second tap on that same option sends the answer.
   Tapping a different option moves the arm. No single tap, and
   no focus landing on a button, can ever submit an answer. */
function renderDecision(data) {
  const textEl = document.getElementById("decisionText");
  const questionEl = document.getElementById("decisionQuestion");
  const noteEl = document.getElementById("decisionNote");
  const optionsEl = document.getElementById("decisionOptions");
  const hintEl = document.getElementById("decisionHint");
  const statusEl = document.getElementById("decisionStatus");
  if (!textEl || !questionEl || !optionsEl || !statusEl) {
    return;
  }
  armedOption = null;

  const card = data.decisionCard;
  const valid = card && typeof card.id === "string" && typeof card.question === "string" &&
    Array.isArray(card.options) && card.options.length > 0;
  const section = document.getElementById("decisionCard");
  if (!valid) {
    textEl.textContent = data.decision;
    questionEl.textContent = "";
    if (noteEl) noteEl.textContent = "";
    optionsEl.textContent = "";
    if (hintEl) hintEl.textContent = "";
    statusEl.textContent = "";
    if (section) {
      section.style.display = data.decision ? "" : "none";
    }
    return;
  }
  if (section) {
    section.style.display = "";
  }

  textEl.textContent = "";
  questionEl.textContent = card.question;
  if (noteEl) {
    noteEl.textContent = typeof card.note === "string" ? card.note : "";
  }
  optionsEl.textContent = "";
  statusEl.textContent = "";
  if (hintEl) {
    hintEl.textContent = "Tap once to select, again to send.";
  }

  /* Already answered this decision (from a previous open)? Show
     the answered state instead of asking again. */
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
    if (hintEl) hintEl.textContent = "";
    statusEl.textContent = "Answer sent to Muse: " + answered.option;
    return;
  }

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
   say who is speaking. The FIRST row of each message takes
   focus; one pinch on it opens that message's options (Read /
   Reply / react / Latest). The date sits at the top of the well
   as a divider, like the phone app.
   SCROLL (build 12-10): a re-render preserves Jeremy's reading
   position — it sticks to the bottom only when he was already
   at/near the bottom (or on first render). A refresh must never
   yank him away from a message he scrolled up to read.
   Missing/empty thread renders an empty list so older data.json
   copies never break the dashboard. */
function renderThread(thread) {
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

      if (idx === 0) {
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
      }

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
    return;
  }
  feedUnits.forEach(function (unit) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "feed-card";
    /* Story image (build 12-11): only a stable https URL from
       feed.json renders — never a local path or a signed/expiring
       link. No image field, no <img>: the card is unchanged. */
    if (typeof unit.image === "string" && unit.image.indexOf("https://") === 0) {
      const img = document.createElement("img");
      img.className = "feed-img";
      img.src = unit.image;
      img.alt = "";
      img.loading = "lazy";
      card.appendChild(img);
    }
    const kickerText = [unit.day, unit.kicker]
      .filter(function (s) { return typeof s === "string" && s; })
      .join(" · ");
    if (kickerText || (typeof unit.category === "string" && unit.category)) {
      const meta = document.createElement("div");
      meta.className = "feed-meta";
      if (kickerText) {
        const kicker = document.createElement("span");
        kicker.className = "feed-kicker";
        kicker.textContent = kickerText;
        meta.appendChild(kicker);
      }
      if (typeof unit.category === "string" && unit.category) {
        const chip = document.createElement("span");
        chip.className = "feed-chip";
        chip.textContent = unit.category;
        meta.appendChild(chip);
      }
      card.appendChild(meta);
    }
    const title = document.createElement("div");
    title.className = "feed-title";
    title.textContent = unit.title;
    card.appendChild(title);
    if (typeof unit.why === "string" && unit.why) {
      const why = document.createElement("div");
      why.className = "feed-why";
      why.textContent = unit.why;
      card.appendChild(why);
    }
    card.addEventListener("click", function () {
      const bodyText = typeof unit.body === "string" ? unit.body : "";
      const full = (unit.why ? unit.why + "\n\n" : "") + stripMarkdown(bodyText);
      openReader(unit.title, full || unit.title, card, {
        title: unit.title,
        why: typeof unit.why === "string" ? unit.why : ""
      });
    });
    list.appendChild(card);
  });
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
        document.getElementById("refreshBtn");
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

/* ---------- Clock ---------- */

/* Clock — always 12-hour with AM/PM. Updates once per second while visible. */
function renderClock() {
  const now = new Date();

  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  if (hours === 0) hours = 12;

  document.getElementById("clock").textContent = hours + ":" + minutes;
  document.getElementById("clockAmpm").textContent = ampm;

  /* The date lives in the thread as a divider (build 12-10);
     keep it current across midnight. */
  const divider = document.querySelector(".date-divider");
  if (divider) {
    divider.textContent = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric"
    });
  }
}

let clockTimer = null;
function startClock() {
  renderClock();
  if (clockTimer === null) {
    clockTimer = setInterval(renderClock, 1000);
  }
}
function stopClock() {
  if (clockTimer !== null) {
    clearInterval(clockTimer);
    clockTimer = null;
  }
}

/* Pause the clock loop when the app is not on screen (display battery + CPU budget). */
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    stopClock();
  } else {
    startClock();
    refreshData();
  }
});
window.addEventListener("pagehide", stopClock);

/* ---------- Input ----------
   D-pad (Neural Band / captouch) arrives as arrow-key focus movement;
   a pinch arrives as Enter / click on the focused element.
   The Back gesture (thumb + middle finger, or Escape) closes an
   open sheet or reader first; with nothing open it maps to
   history.back(), as before. */
document.getElementById("refreshBtn").addEventListener("click", function () {
  refreshData();
  renderClock();
});
document.getElementById("latestBtn").addEventListener("click", function () {
  jumpToLatest();
});
document.getElementById("tabChat").addEventListener("click", function () {
  showView("chat", true);
});
document.getElementById("tabFeed").addEventListener("click", function () {
  showView("feed", true);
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
     otherwise on Refresh. */
  const firstBtn = document.querySelector(".decision-btn");
  if (firstBtn) {
    firstBtn.focus();
  } else {
    document.getElementById("refreshBtn").focus();
  }
});
startClock();
