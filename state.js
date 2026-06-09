/**
 * state.js — Central mutable game state
 * All modules read/write this single object.
 */
const state = {
  currentStage:  0,
  grid:          [],       // 2-D array of letters
  words:         [],       // string[]
  placed:        [],       // { word, cells: [[r,c], ...] }[]
  found:         [],       // indices into placed[]

  // selection
  selecting:     false,
  selStart:      null,     // [r, c]
  selCurrent:    null,     // [r, c]
  selCells:      [],       // [[r, c], ...]

  // game stats
  timerSec:      0,
  timerInterval: null,
  score:         0,
  hintsUsed:     0,

  // preferences
  soundOn:       true,
  paused:        false,
};
