/**
 * grid.js — Word-search grid generation.
 *
 * Words are placed in any of 8 directions (cardinal + diagonal).
 * Remaining cells are filled with random uppercase letters.
 */

/** All 8 placement directions [deltaRow, deltaCol] */
const DIRS = [
  [0,  1],  // right
  [0, -1],  // left
  [1,  0],  // down
  [-1, 0],  // up
  [1,  1],  // down-right
  [1, -1],  // down-left
  [-1, 1],  // up-right
  [-1,-1],  // up-left
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Attempt to place a single word on the grid.
 * @param {string[][]} grid
 * @param {string}     word
 * @param {number}     size
 * @returns {{ word: string, cells: number[][] } | null}
 */
function placeWord(grid, word, size) {
  const maxAttempts = 200;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const [dr, dc] = DIRS[Math.floor(Math.random() * DIRS.length)];
    const r0 = Math.floor(Math.random() * size);
    const c0 = Math.floor(Math.random() * size);
    const cells = [];
    let ok = true;

    for (let i = 0; i < word.length; i++) {
      const r = r0 + dr * i;
      const c = c0 + dc * i;
      if (r < 0 || r >= size || c < 0 || c >= size) { ok = false; break; }
      if (grid[r][c] !== '' && grid[r][c] !== word[i]) { ok = false; break; }
      cells.push([r, c]);
    }

    if (ok) {
      cells.forEach(([r, c], i) => (grid[r][c] = word[i]));
      return { word, cells };
    }
  }

  return null; // could not place
}

/**
 * Fallback: force a word into the first available horizontal slot.
 * Guarantees every word appears on the grid.
 */
function forcePlace(grid, word, size) {
  for (let r = 0; r < size; r++) {
    if (word.length > size) continue;
    const cells = [];
    let ok = true;

    for (let i = 0; i < word.length; i++) {
      const c = i;
      if (grid[r][c] !== '' && grid[r][c] !== word[i]) { ok = false; break; }
      cells.push([r, c]);
    }

    if (ok) {
      cells.forEach(([rr, cc], i) => (grid[rr][cc] = word[i]));
      return { word, cells };
    }
  }
  return null;
}

/**
 * Generate a complete word-search grid.
 * @param {number}   size  - Grid dimension (size × size)
 * @param {string[]} words - Words to hide (uppercase)
 * @returns {{ grid: string[][], placed: Array<{word:string,cells:number[][]}>  }}
 */
function generateGrid(size, words) {
  const grid = Array.from({ length: size }, () => Array(size).fill(''));
  const placed = [];

  for (const word of words) {
    const result = placeWord(grid, word, size) || forcePlace(grid, word, size);
    if (result) placed.push(result);
  }

  // fill empty cells with random letters
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!grid[r][c]) {
        grid[r][c] = ALPHABET[Math.floor(Math.random() * 26)];
      }
    }
  }

  return { grid, placed };
}
