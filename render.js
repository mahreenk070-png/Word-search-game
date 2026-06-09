/**
 * render.js — All DOM rendering functions.
 */

/* ── Helpers ── */

/** Return the <td> element at grid position [r, c]. */
function getCell(r, c) {
  return document.querySelector(`.grid-cell[data-r="${r}"][data-c="${c}"]`);
}

/** Format seconds as "M:SS". */
function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/* ── Grid ── */

/**
 * Build the full grid table from state.grid.
 * Attaches mouse/touch event listeners to every cell.
 */
function renderGrid() {
  const table = document.getElementById('grid-table');
  table.innerHTML = '';
  const size = state.grid.length;

  for (let r = 0; r < size; r++) {
    const tr = document.createElement('tr');

    for (let c = 0; c < size; c++) {
      const td = document.createElement('td');
      td.className = 'grid-cell';
      td.textContent = state.grid[r][c];
      td.dataset.r = r;
      td.dataset.c = c;

      td.addEventListener('mousedown',  (e) => onCellDown(e, r, c));
      td.addEventListener('mouseenter', (e) => onCellEnter(e, r, c));
      td.addEventListener('touchstart', (e) => onCellDown(e, r, c), { passive: false });
      td.addEventListener('touchmove',  (e) => onTouchMove(e),       { passive: false });

      tr.appendChild(td);
    }
    table.appendChild(tr);
  }

  // global release listeners (added once, harmless if duplicated)
  document.addEventListener('mouseup',  onCellUp);
  document.addEventListener('touchend', onCellUp);

  // re-apply found colors from existing state (e.g. after restart)
  state.found.forEach(fi => applyFoundColors(fi));
}

/* ── Word lists ── */

/** Render the sidebar word list. */
function renderWordList() {
  const list = document.getElementById('word-list-sidebar');
  list.innerHTML = '';

  state.placed.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'word-item' + (state.found.includes(i) ? ' found' : '');
    div.id = `word-${i}`;
    div.textContent = p.word;
    list.appendChild(div);
  });
}

/** Render the mobile bottom word list. */
function renderMobileWords() {
  const mw = document.getElementById('mobile-words');
  mw.innerHTML = '';

  state.placed.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'word-item' + (state.found.includes(i) ? ' found' : '');
    div.id = `mword-${i}`;
    div.textContent = p.word;
    mw.appendChild(div);
  });
}

/* ── HUD ── */

/** Update the timer display. */
function updateTimer() {
  document.getElementById('timer-val').textContent = formatTime(state.timerSec);
}

/** Update the progress bar and label. */
function updateProgress() {
  const total = state.placed.length;
  const found = state.found.length;
  const pct   = total ? (found / total * 100) : 0;
  document.getElementById('progress-fill').style.width = pct + '%';
  document.getElementById('progress-text').textContent = `${found} / ${total} found`;
}

/* ── Found-word visuals ── */

/**
 * Color all cells of a found word and animate them.
 * @param {number} foundIndex - index into state.placed[]
 */
function applyFoundColors(foundIndex) {
  const colorIdx = foundIndex % 8;
  state.placed[foundIndex].cells.forEach(([r, c]) => {
    const el = getCell(r, c);
    if (!el) return;
    el.classList.remove('selecting');
    for (let i = 0; i < 8; i++) el.classList.remove(`found-${i}`);
    el.classList.add(`found-${colorIdx}`, 'popping');
    setTimeout(() => el.classList.remove('popping'), 400);
  });
}

/**
 * Strike-through the word in both word lists.
 * @param {number} idx - index into state.placed[]
 */
function markWordFound(idx) {
  const el  = document.getElementById(`word-${idx}`);
  const mel = document.getElementById(`mword-${idx}`);
  if (el)  el.classList.add('found');
  if (mel) mel.classList.add('found');
}

/* ── Level select ── */

/** Build/refresh the level-select grid from STAGES + stored progress. */
function buildLevelGrid() {
  const container = document.getElementById('level-grid');
  container.innerHTML = '';
  const p = getProgress();

  STAGES.forEach(s => {
    const unlocked  = isUnlocked(s.id);
    const completed = isCompleted(s.id);

    const card = document.createElement('div');
    card.className =
      'level-card' +
      (unlocked  ? '' : ' locked') +
      (completed ? ' completed' : '');

    const stars      = completed ? (p[s.id]?.stars || 1) : 0;
    const starsHtml  = completed
      ? `<div class="level-stars">${[1,2,3].map(n => `<div class="star${n <= stars ? ' filled' : ''}"></div>`).join('')}</div>`
      : '';

    card.innerHTML = `
      <div class="level-num">${String(s.id).padStart(2, '0')}</div>
      <div class="level-name">${s.name}</div>
      <div class="level-desc">${s.desc}</div>
      ${starsHtml}
      ${completed ? '<div class="level-badge badge-done">Done</div>'   : ''}
      ${!unlocked ? '<div class="level-badge badge-locked">Locked</div>' : ''}
    `;

    if (unlocked) card.addEventListener('click', () => startGame(s.id));
    container.appendChild(card);
  });
}

/* ── Start screen meta ── */

/** Refresh the stats shown on the start screen. */
function updateStartMeta() {
  const p         = getProgress();
  const completed = Object.keys(p).length;
  const best      = Math.max(0, ...Object.values(p).map(v => v.score || 0));
  document.getElementById('meta-stages').textContent = STAGES.length;
  document.getElementById('meta-completed').textContent = completed;
  document.getElementById('meta-best-score').textContent = best > 0 ? best : '—';
}
