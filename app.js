"use strict";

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
  const data = currentData || loadData();
  document.getElementById("nextTitle").textContent = data.nextJob.title;
  document.getElementById("nextDetail").textContent = data.nextJob.detail;
  document.getElementById("decisionText").textContent = data.decision;
  document.getElementById("weatherText").textContent = data.weather;
  renderThread(data.thread);
}

/* Message thread — chat-style bubbles. Muse left, Jeremy right,
   each with a small time label. Missing/empty thread renders an
   empty list so older data.json copies never break the dashboard. */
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
    const row = document.createElement("div");
    row.className = "msg-row " + (msg.from === "jeremy" ? "msg-jeremy" : "msg-muse");

    const bubble = document.createElement("div");
    bubble.className = "msg-bubble";
    bubble.textContent = msg.text;
    row.appendChild(bubble);

    if (msg.time) {
      const time = document.createElement("div");
      time.className = "msg-time";
      time.textContent = msg.time;
      row.appendChild(time);
    }

    list.appendChild(row);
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
refreshData();
startClock();
/* Start with the Refresh button focused so a pinch works immediately. */
document.getElementById("refreshBtn").focus();
