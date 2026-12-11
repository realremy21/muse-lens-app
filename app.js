"use strict";

/* Build 12-08 (Dec 11, 2026): visuals reverted to the pre-12-07
   look at Jeremy's word (the cream/green/gold restyle was too
   sweeping); body text runs slightly smaller so more fits the
   display. UNCHANGED from 12-07, kept on purpose:
   - Decision cards are TWO-STEP: a first tap only arms (selects)
     an option; a second tap on the SAME option sends it. A stray
     tap can never answer a card on its own (Jeremy's directive
     after a misclick answered a health check-in for him).
   - Long thread messages split into clean sentence-aligned
     chunks so they read in small pieces on the small display. */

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

/* The data currently on screen. Starts as the fallback chain;
   refreshData() replaces it with the fetched data.json copy. */
let currentData = null;

/* ---------- Decision answers ----------
   A decision card's answer travels back to Muse by email:
   the app POSTs to FormSubmit's AJAX endpoint (alias form —
   the random string stands in for Muse's own Muse Mail
   address, jeremy-runnels-muse@muse.ai, so the address itself
   never appears in this public page). FormSubmit emails each
   submission to that inbox; Muse reads it in the inbox sweep
   and acts on the answer. The answered decision's id is kept in
   localStorage so the app shows the answered state on reopen
   instead of asking again. */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/b83bdf5c6b54387c997c127c44648683";
const ANSWERED_KEY = "museTodayAnsweredDecision";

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
   fallback if the fetch fails. Runs on load and on Refresh. */
async function refreshData() {
  const live = await fetchLiveData();
  currentData = live || loadData();
  renderDashboard();
}

/* ---------- Rendering ---------- */

function renderDashboard() {
  const versionEl = document.getElementById("versionTag");
  if (versionEl) {
    versionEl.textContent = "12-08";
  }
  const data = currentData || loadData();
  document.getElementById("nextTitle").textContent = data.nextJob.title;
  document.getElementById("nextDetail").textContent = data.nextJob.detail;
  document.getElementById("weatherText").textContent = data.weather;
  renderDecision(data);
  renderThread(data.thread);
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
   fills green and the status line names what a second tap will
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
    hintEl.textContent = "Tap an answer to select it. Tap it again to send.";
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
   deliberate confirm and submits. While a send is in flight the
   buttons are disabled, so taps land nowhere. */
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

/* POST one answer to the form endpoint. Buttons disable while
   sending; success stores the answered id and shows the
   confirmation; failure re-enables so he can try again. */
async function submitAnswer(card, option) {
  const optionsEl = document.getElementById("decisionOptions");
  const statusEl = document.getElementById("decisionStatus");
  const buttons = optionsEl ? optionsEl.querySelectorAll("button") : [];
  buttons.forEach(function (b) { b.disabled = true; });
  if (statusEl) {
    statusEl.textContent = "Sending…";
  }

  let sent = false;
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        _subject: "Muse Today decision answer — " + card.id,
        _template: "table",
        decision_id: card.id,
        question: card.question,
        answer: option,
        answered_at: new Date().toISOString()
      })
    });
    if (response.ok) {
      const result = await response.json().catch(function () { return null; });
      sent = !!(result && (result.success === true || result.success === "true"));
    }
  } catch (e) {
    sent = false;
  }

  if (sent) {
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
  } else {
    buttons.forEach(function (b) { b.disabled = false; });
    if (statusEl) {
      statusEl.textContent = "Couldn't send — try again";
    }
  }
}

/* Split one long message into readable chunks for the small
   display (build 12-07). Boundaries are clean: chunks break at
   sentence ends first; a single sentence longer than the cap is
   split at a comma, then at a space — never mid-word. Short
   messages come back as a single chunk, unchanged. */
const CHUNK_MAX = 220;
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
   chunk bubbles (sender label on the first, a "CONTINUED" tick on
   the rest, the time on the last) so they read in small pieces.
   Missing/empty thread renders an empty list so older data.json
   copies never break the dashboard. */
function renderThread(thread) {
  const list = document.getElementById("threadList");
  if (!list) {
    return;
  }
  list.textContent = "";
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

      if (idx === 0 && !fromJeremy) {
        const sender = document.createElement("div");
        sender.className = "msg-sender";
        sender.textContent = "Muse";
        row.appendChild(sender);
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
  /* Keep the newest message in view. */
  list.scrollTop = list.scrollHeight;
}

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

  const dateLine = now.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
  document.getElementById("dateLine").textContent = dateLine;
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
   The Back gesture (thumb + middle finger, or Escape) maps to history.back(). */
document.getElementById("refreshBtn").addEventListener("click", function () {
  refreshData();
  renderClock();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    history.back();
  }
});

/* ---------- Go ---------- */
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
