/**
 * main.js — App entry point.
 * Runs the logo animation and boots the start screen.
 */

/* ── Logo animation ── */
(function initLogo() {
  const LETTERS = 'WORDSEARCH';
  const container = document.getElementById('logo-grid');
  if (!container) return;

  container.style.gridTemplateColumns = 'repeat(5, 1fr)';

  for (let i = 0; i < LETTERS.length; i++) {
    const cell = document.createElement('div');
    cell.className  = 'logo-cell';
    cell.textContent = LETTERS[i];
    container.appendChild(cell);
  }

  let idx = 0;
  setInterval(() => {
    const cells = container.querySelectorAll('.logo-cell');
    cells.forEach(c => c.classList.remove('lit'));
    cells[idx % LETTERS.length].classList.add('lit');
    idx++;
  }, 400);
})();

/* ── Boot ── */
showStart();
