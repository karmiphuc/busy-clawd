import { put, stamp } from './pixels'

/** Small pictures in rows of letters, each a color. */

export const INKS: Readonly<Record<string, string>> = {
  r: '#cc3a44', R: '#9c2833', o: '#ee8a3c', O: '#c9682a', y: '#f2bd4c', Y: '#d99a2b', g: '#2f8561', G: '#1f5c43', l: '#8fd0b2', b: '#6aabf2', B: '#34508c', p: '#ee8fb4', P: '#c25f8b',
  v: '#a89af0', V: '#6d58b8', w: '#f4f1eb', W: '#cfd8d3', s: '#9aa8a1', k: '#3d3b39', n: '#a8713f', N: '#74492a', t: '#ead2a0', c: '#d97758', i: '#cfe3f0', a: '#7f958b', j: '#1fa35a', J: '#157a43', L: '#c3dc35',
}
const outline = (x: number, y: number, rows: readonly string[]): void =>
  rows.forEach((row, j) => {
    for (const run of row.matchAll(/[^.]+/g)) put(x + run.index - 0.5, y + j - 0.5, run[0].length + 1, 2, '#9aa8a1')
  })
/** One whole pixel to a letter. Rows and runs that are the same are drawn as one. */
export const art = (x: number, y: number, rows: readonly string[]): void => {
  // Something white has a thin edge, or it is lost on a white background.
  if (rows.some(row => /^\.*w|w\.*$/.test(row))) outline(x, y, rows)
  for (let j = 0; j < rows.length; ) {
    let high = 1
    while (rows[j + high] === rows[j]) high += 1
    for (const run of (rows[j] ?? '').matchAll(/([^.])\1*/g)) put(x + run.index, y + j, run[0].length, high, INKS[run[1] ?? ''] ?? '#1f1e1e')
    j += high
  }
}
/** The same at half the size. */
export const small = (x: number, y: number, rows: readonly string[]): void => stamp(x, y, rows, INKS)

export const DIGITS = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|..#|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map(digit => digit.split('|'))
/** One digit, three wide and five high, or that many times `size`. */
export const digit = (x: number, y: number, n: number, color: string, size = 1): void =>
  (DIGITS[n] ?? []).forEach((row, j) => {
    for (const run of row.matchAll(/#+/g)) put(x + run.index * size, y + j * size, run[0].length * size, size, color)
  })
