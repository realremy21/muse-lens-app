"use strict";

/* ============================================================
   Muse Today — data
   ------------------------------------------------------------
   Everything the dashboard shows comes from this ONE object.
   To go live later, replace these placeholder values (or drop a
   JSON object with the same shape into localStorage under the
   key "museTodayData" — the app reads that first).
   ============================================================ */
const MUSE_DATA = {
  nextJob: {
    title: "Next job — see Muse app",
    detail: "Your next appointment will appear here once live data is wired in"
  },
  decision: "Open decision — see Muse app",
  weather: "Weather summary will appear here once live data is wired in"
};

/* Load live data if a newer copy has been stashed in local storage. */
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

/* ---------- Rendering ---------- */

function renderDashboard() {
  const data = loadData();
  document.getElementById("nextTitle").textContent = data.nextJob.title;
  document.getElementById("nextDetail").textContent = data.nextJob.detail;
  document.getElementById("decisionText").textContent = data.decision;
  document.getElementById("weatherText").textContent = data.weather;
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
    renderDashboard();
  }
});
window.addEventListener("pagehide", stopClock);

/* ---------- Input ----------
   D-pad (Neural Band / captouch) arrives as arrow-key focus movement;
   a pinch arrives as Enter / click on the focused element.
   The Back gesture (thumb + middle finger, or Escape) maps to history.back(). */
document.getElementById("refreshBtn").addEventListener("click", function () {
  renderDashboard();
  renderClock();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    history.back();
  }
});

/* ---------- Go ---------- */
renderDashboard();
startClock();
/* Start with the Refresh button focused so a pinch works immediately. */
document.getElementById("refreshBtn").focus();
