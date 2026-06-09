/**
 * selection.js — Mouse and touch drag-selection logic.
 *
 * Computes the straight-line path between two grid cells
 * and validates the selection against placed words.
 */

/* ── Event handlers ── */

function onCellDown(e, r, c) {
  e.preventDefault();
  state.selecting  = true;
  state.selStart   = [r, c];
  state.selCurrent = [r, c];
  updateSelection();
  playSelect();
}

function onCellEnter(e, r, c) {
  if (!state.selecting) return;
  state.selCurrent = [r, c];
  updateSelection();
}

function onTouchMove(e) {
  e.preventDefault();
  const touch = e.touches[0];
  const el    = document.elementFromPoint(touch.clientX, touch.clientY);
  if (el && el.classList.contains('grid-cell')) {
    const r = parseInt(el.dataset.r, 10);
    const c = parseInt(el.dataset.c, 10);
    if (!state.selCurrent || state.selCurrent[0] !== r || state.selCurrent[1] !== c) {
      state.selCurrent = [r, c];
      updateSelection();
    }
  }
}

function onCellUp() {
  if (!state.selecting) return;
  state.selecting = false;
  checkSelection();
  clearSelectionHighlight();
}

/* ── Geometry ── */

/**
 * Return the cells forming the best straight line between (r1,c1) and (r2,c2).
 * Supports horizontal, vertical, and 45° diagonal directions only.
 * When the drag is off-axis the dominant axis wins.
 */
function getCellsInLine(r1, c1, r2, c2) {
  const dr = r2 - r1;
  const dc = c2 - c1;

  if (dr === 0 && dc === 0) return [[r1, c1]];

  const isDiag     = Math.abs(dr) === Math.abs(dc);
  const isCardinal = dr === 0 || dc === 0;

  let nr, nc, steps;

  if (isDiag || isCardinal) {
    steps = Math.max(Math.abs(dr), Math.abs(dc));
    nr    = dr === 0 ? 0 : Math.sign(dr);
    nc    = dc === 0 ? 0 : Math.sign(dc);
  } else {
    // snap to dominant axis
    if (Math.abs(dr) >= Math.abs(dc)) {
      steps = Math.abs(dr);
      nr    = Math.sign(dr);
      nc    = 0;
    } else {
      steps = Math.abs(dc);
      nr    = 0;
      nc    = Math.sign(dc);
    }
  }

  const cells = [];
  for (let i = 0; i <= steps; i++) cells.push([r1 + nr * i, c1 + nc * i]);
  return cells;
}

/* ── Selection highlight ── */

function updateSelection() {
  // clear old highlight
  document.querySelectorAll('.grid-cell.selecting')
    .forEach(el => el.classList.remove('selecting'));

  if (!state.selStart || !state.selCurrent) return;

  const [r1, c1] = state.selStart;
  const [r2, c2] = state.selCurrent;
  state.selCells  = getCellsInLine(r1, c1, r2, c2);

  state.selCells.forEach(([r, c]) => {
    const el = getCell(r, c);
    if (el) el.classList.add('selecting');
  });
}

function clearSelectionHighlight() {
  document.querySelectorAll('.grid-cell.selecting')
    .forEach(el => el.classList.remove('selecting'));
  state.selCells   = [];
  state.selStart   = null;
  state.selCurrent = null;
}

/* ── Match check ── */

/**
 * Read the letters of the current selection, compare against every unFound word
 * (forward and backward), and call onWordFound() if there is a match.
 */
function checkSelection() {
  if (!state.selCells.length) return;

  const word    = state.selCells.map(([r, c]) => state.grid[r][c]).join('');
  const wordRev = word.split('').reverse().join('');

  state.placed.forEach((p, i) => {
    if (state.found.includes(i)) return;
    if (p.word === word || p.word === wordRev) {
      onWordFound(i);
    }
  });
}

/**
 * Handle a successfully found word.
 * @param {number} idx - index into state.placed[]
 */
function onWordFound(idx) {
  state.found.push(idx);

  applyFoundColors(idx);
  markWordFound(idx);

  // scoring: base (per letter) + time bonus
  const stage     = STAGES[state.currentStage - 1];
  const base      = state.placed[idx].word.length * 10;
  const timeBonus = Math.max(0, Math.floor((stage.timeBonus - state.timerSec) / 10));
  state.score    += base + timeBonus;

  document.getElementById('score-val').textContent = state.score;
  updateProgress();
  playFound();
  showToast(`Found: ${state.placed[idx].word}  +${base + timeBonus} pts`);

  if (state.found.length === state.placed.length) {
    setTimeout(completeLevel, 600);
  }
}
