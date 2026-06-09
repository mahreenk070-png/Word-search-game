/**
 * ui.js — Screen navigation and toast notifications.
 */

/* ── Screen switching ── */

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function showStart() {
  updateStartMeta();
  showScreen('start-screen');
}

function showLevelSelect() {
  buildLevelGrid();
  showScreen('level-screen');
}

/* ── Toast ── */

let _toastTimer = null;

/**
 * Show a brief notification at the bottom of the screen.
 * @param {string} msg
 */
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}
