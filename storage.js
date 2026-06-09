/**
 * storage.js — LocalStorage helpers for persisting stage progress.
 *
 * Schema stored under 'ws_progress':
 *   { [stageId]: { score: number, stars: number, time: number } }
 */

const STORAGE_KEY = 'ws_progress';

/** Return the full progress object (safe — always returns {}). */
function getProgress() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch (_) {
    return {};
  }
}

/**
 * Save a completed stage. Only overwrites if the new score is higher.
 * @param {number} stageId
 * @param {{ score: number, stars: number, time: number }} data
 */
function saveProgress(stageId, data) {
  const p = getProgress();
  if (!p[stageId] || p[stageId].score < data.score) {
    p[stageId] = data;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

/**
 * Returns true if the given stage may be played.
 * Stage 1 is always unlocked; subsequent stages require the previous one to be complete.
 */
function isUnlocked(stageId) {
  if (stageId === 1) return true;
  return !!getProgress()[stageId - 1];
}

/** Returns true if the stage has been completed at least once. */
function isCompleted(stageId) {
  return !!getProgress()[stageId];
}
