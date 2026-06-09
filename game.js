/**
 * game.js — Core game lifecycle:
 *   startGame → (play) → completeLevel
 * Also handles pause/resume, restart, hint, and sound toggle.
 */

/* ── Start ── */

/**
 * Initialize and launch a stage.
 * @param {number} stageId
 */
function startGame(stageId) {
  const stage = STAGES.find(s => s.id === stageId);
  if (!stage) return;

  // reset timer
  clearInterval(state.timerInterval);

  // reset state
  Object.assign(state, {
    currentStage:  stageId,
    timerSec:      0,
    score:         0,
    found:         [],
    hintsUsed:     0,
    paused:        false,
    selecting:     false,
    selStart:      null,
    selCurrent:    null,
    selCells:      [],
  });

  // generate grid
  const { grid, placed } = generateGrid(stage.size, stage.words);
  state.grid   = grid;
  state.placed = placed;
  state.words  = stage.words;

  // update HUD
  document.getElementById('stage-num').textContent = stageId;
  document.getElementById('score-val').textContent = '0';
  updateTimer();
  updateProgress();

  // build DOM
  renderGrid();
  renderWordList();
  renderMobileWords();

  showScreen('game-screen');

  // start timer
  state.timerInterval = setInterval(() => {
    if (!state.paused) {
      state.timerSec++;
      updateTimer();
    }
  }, 1000);
}

/* ── Pause / Resume ── */

function pauseGame() {
  state.paused = true;
  document.getElementById('pause-overlay').classList.add('visible');
}

function resumeGame() {
  state.paused = false;
  document.getElementById('pause-overlay').classList.remove('visible');
}

/* ── Restart ── */

function restartLevel() {
  document.getElementById('pause-overlay').classList.remove('visible');
  startGame(state.currentStage);
}

/* ── Quit ── */

function quitToMenu() {
  clearInterval(state.timerInterval);
  document.getElementById('pause-overlay').classList.remove('visible');
  showLevelSelect();
}

/* ── Hint ── */

/**
 * Flash the first cell of a random unFound word.
 * Deducts 50 pts from the score.
 */
function useHint() {
  const unFound = state.placed
    .map((_, i) => i)
    .filter(i => !state.found.includes(i));

  if (!unFound.length) return;

  const idx   = unFound[Math.floor(Math.random() * unFound.length)];
  const [r, c] = state.placed[idx].cells[0];
  const el    = getCell(r, c);

  if (el) {
    el.classList.add('selecting');
    setTimeout(() => el.classList.remove('selecting'), 1200);
  }

  state.hintsUsed++;
  state.score = Math.max(0, state.score - 50);
  document.getElementById('score-val').textContent = state.score;

  playHint();
  showToast(`Hint: look for "${state.placed[idx].word}"`);
}

/* ── Sound toggle ── */

function toggleSound() {
  state.soundOn = !state.soundOn;
  const btn = document.getElementById('sound-btn');
  btn.textContent = state.soundOn ? 'VOL' : 'MUTE';
  btn.style.color = state.soundOn ? '' : 'var(--accent2)';
}

/* ── Complete ── */

/** Called when all words are found. */
function completeLevel() {
  clearInterval(state.timerInterval);
  playWin();

  const stage   = STAGES[state.currentStage - 1];
  const timeStr = formatTime(state.timerSec);

  // star rating logic
  let stars = 1;
  if (state.hintsUsed === 0 && state.timerSec <= stage.timeBonus)                stars = 3;
  else if (state.hintsUsed <= 1 && state.timerSec <= stage.timeBonus * 1.5)      stars = 2;

  saveProgress(state.currentStage, { score: state.score, stars, time: state.timerSec });

  // populate complete screen
  document.getElementById('complete-title').textContent    = `Stage ${state.currentStage} Complete!`;
  document.getElementById('complete-subtitle').textContent = `${stage.name} — Well done!`;
  document.getElementById('cs-time').textContent           = timeStr;
  document.getElementById('cs-score').textContent          = state.score;
  document.getElementById('cs-words').textContent          = state.placed.length;
  document.getElementById('cs-hints').textContent          = state.hintsUsed;

  // star display
  const starsEl = document.getElementById('rating-stars');
  starsEl.innerHTML = '';
  [1, 2, 3].forEach((n, i) => {
    const d = document.createElement('div');
    d.className = 'rating-star' + (n <= stars ? ' lit' : '');
    d.style.animationDelay = `${i * 0.15}s`;
    d.textContent = '★';
    starsEl.appendChild(d);
  });

  // hide "Next Stage" if this was the last stage
  document.getElementById('next-level-btn').style.display =
    state.currentStage < STAGES.length ? '' : 'none';

  showScreen('complete-screen');
}

/* ── Post-complete actions ── */

function nextLevel() {
  const next = state.currentStage + 1;
  if (next <= STAGES.length) startGame(next);
  else showLevelSelect();
}

function replayLevel() {
  startGame(state.currentStage);
}
