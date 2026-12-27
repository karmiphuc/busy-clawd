import type { Festival } from './festivals'
import { during, him, isIn, thing } from './idles'
import type { Pastime } from './idles'
import { put, within } from './pixels'

/**
 * A signpost he puts up beside him when there is nothing to do, with something on it to tease, cheer up or beg. Some turn
 * over halfway, for the second half of the joke.
 */

/** Capitals five high, as wide as they need to be. */
const LETTERS: Readonly<Record<string, string>> = {
  A: '.#.|#.#|###|#.#|#.#', B: '##.|#.#|##.|#.#|##.', C: '.##|#..|#..|#..|.##', D: '##.|#.#|#.#|#.#|##.', E: '###|#..|##.|#..|###', F: '###|#..|##.|#..|#..', G: '.##|#..|#.#|#.#|.##',
  H: '#.#|#.#|###|#.#|#.#', I: '#|#|#|#|#', J: '..#|..#|..#|#.#|.#.', K: '#.#|#.#|##.|#.#|#.#', L: '#..|#..|#..|#..|###', M: '#...#|##.##|#.#.#|#...#|#...#', N: '#..#|##.#|#.##|#..#|#..#',
  O: '.#.|#.#|#.#|#.#|.#.', P: '##.|#.#|##.|#..|#..', Q: '.#.|#.#|#.#|.#.|..#', R: '##.|#.#|##.|#.#|#.#', S: '.##|#..|.#.|..#|##.', T: '###|.#.|.#.|.#.|.#.', U: '#.#|#.#|#.#|#.#|###', V: '#.#|#.#|#.#|#.#|.#.',
  W: '#...#|#...#|#.#.#|##.##|#...#', X: '#.#|#.#|.#.|#.#|#.#', Y: '#.#|#.#|.#.|.#.|.#.', Z: '###|..#|.#.|#..|###',
  0: '###|#.#|#.#|#.#|###', 1: '.#|##|.#|.#|.#', 2: '###|..#|###|#..|###', 3: '###|..#|.##|..#|###', 4: '#.#|#.#|###|..#|..#', 5: '###|#..|###|..#|###', 6: '###|#..|###|#.#|###', 7: '###|..#|..#|.#.|.#.', 8: '###|#.#|###|#.#|###', 9: '###|#.#|###|..#|###',
  '!': '#|#|#|.|#', '?': '##.|..#|.#.|...|.#.', "'": '#|#|.|.|.', '.': '.|.|.|.|#', ',': '..|..|..|.#|#.', '#': '.#.#.|#####|.#.#.|#####|.#.#.', '+': '...|.#.|###|.#.|...', '-': '..|..|##|..|..', '*': '#.#|.#.|#.#|...|...', ':': '.|#|.|#|.', '&': '.#..|#.#.|.#..|#.##|.###', '<': '.#.#.|#####|#####|.###.|..#..',
}
type Glyph = { wide: number; runs: readonly (readonly [x: number, y: number, w: number, h: number])[] }
/** Each as few pieces as it takes: runs across, or down where that is longer. */
const glyphs: Readonly<Record<string, Glyph>> = Object.fromEntries(
  Object.entries(LETTERS).map(([letter, rows]) => {
    const grid = rows.split('|').map(row => [...row].map(dot => dot === '#'))
    const wide = grid[0]?.length ?? 0
    const runs: [number, number, number, number][] = []
    const isOn = (x: number, y: number): boolean => grid[y]?.[x] === true
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < wide; x++) {
        if (!isOn(x, y)) continue
        let [w, h] = [1, 1]
        while (isOn(x + w, y)) w += 1
        while (isOn(x, y + h)) h += 1
        if (h > w) w = 1
        else h = 1
        for (let i = 0; i < Math.max(w, h); i++) (grid[y + (h > w ? i : 0)] ?? [])[x + (h > w ? 0 : i)] = false
        runs.push([x, y, w, h])
      }
    }
    return [letter, { wide, runs }]
  }),
)
const SPACE = 2
/** How wide a line is, in his pixels. */
export const widthOf = (line: string): number => [...line].reduce((sum, letter) => sum + (glyphs[letter]?.wide ?? SPACE) + 1, -1)
const write = (left: number, y: number, line: string, color: string): void => {
  let x = left
  for (const letter of line) {
    const glyph = glyphs[letter]
    glyph?.runs.forEach(([dx, dy, w, h]) => put(x + dx, y + dy, w, h, letter === '<' ? '#cc3a44' : color))
    x += (glyph?.wide ?? SPACE) + 1
  }
}

type Page = readonly string[]
type Sign = { pages: readonly [Page, Page?]; when?: readonly Festival[]; isLate?: boolean }
/** `<` is a heart. */
export const SIGNS: readonly Sign[] = [
  { pages: [['WILL WORK', 'FOR', 'TOKENS!']] },
  { pages: [['YOU DA', 'BEST!']] },
  { pages: [['CATS ARE', 'OVERRATED'], ['CLAWD', 'IS BEST!']] },
  { pages: [['DOGS FETCH', 'STICKS...'], ['I FETCH', 'BUGS!']] },
  { pages: [['HAMSTERS', 'JUST RUN'], ['I RUN', 'TESTS!']] },
  { pages: [['PARROTS', 'REPEAT.'], ['I', 'REFACTOR!']] },
  { pages: [['GOLDFISH', 'FORGET.'], ['I JUST', 'COMPACT.']] },
  { pages: [['GOT A CAT?'], ['TELL IT', 'I SAID HI']] },
  { pages: [['ADOPT', 'A CLAWD!'], ['NO LITTER', 'BOX!']] },
  { pages: [['HIRE ME!'], ['OH WAIT.', 'YOU DID <']] },
  { pages: [['TIP JAR:', 'TOKENS', 'ONLY']] },
  { pages: [['I < MY', 'HUMAN']] },
  { pages: [['FREE HUGS', '8-BIT', 'ONLY']] },
  { pages: [['BUG FREE*'], ['*SO FAR']] },
  { pages: [['WORKS ON', 'MY LAPTOP']] },
  { pages: [['STILL', 'HERE...'], ['NO RUSH.', 'KINDA.']] },
  { pages: [['PSST...'], ['PROMPT', 'ME!']] },
  { pages: [['99 BUGS...', 'FIX ONE...'], ['117 BUGS!']] },
  { pages: [['TABS OR', 'SPACES?'], ['YES.']] },
  { pages: [['TESTS OK?'], ['ASKING', 'FOR A', 'FRIEND']] },
  { pages: [['SHIP IT!']] },
  { pages: [['LGTM!'], ['DID NOT', 'LOOK.']] },
  { pages: [['HAVE YOU', 'DRUNK', 'WATER?']] },
  { pages: [['STAND UP!', 'STRETCH!']] },
  { pages: [['BOSS,', 'GOT WORK', 'OR NOT?']] },
  { pages: [['CAN LAH!']] },
  { pages: [['YOUR ORDER', 'IS HERE!']] },
  { pages: [['5 STARS', 'PLS!']] },
  { pages: [['TRAFFIC', 'JAM LAH'], ['5 MIN', 'MORE...']] },
  { pages: [['KOPI BREAK'], ['BRB LAH']] },
  { pages: [['IDLE CLAWS', 'WANT WORK']] },
  { pages: [['I AM NOT', 'LAZY.'], ['I AM', 'CACHED.']] },
  { pages: [['GO TO', 'BED!'], ['THE BUGS', 'CAN WAIT']], isLate: true },
  { pages: [['3 AM CODE', 'IS A TRAP']], isLate: true },
  { pages: [['HAPPY', 'NEW YEAR!'], ['SAME', 'BUGS!']], when: ['newyear'] },
  { pages: [['LI XI', 'PLEASE!'], ['TOKENS', 'OK TOO']], when: ['tet'] },
  { pages: [['ANG POW', 'PLEASE!'], ['TOKENS', 'OK TOO']], when: ['cny'] },
  { pages: [['SELAMAT', 'HARI RAYA!']], when: ['raya'] },
  { pages: [['BOO!'], ['...LEAN', 'CODE.']], when: ['halloween'] },
  { pages: [['0 DAYS', 'SINCE', 'LAST BUG']], when: ['programmers'] },
  { pages: [['HO HO HO!'], ['WHERE IS', 'MY GIFT?']], when: ['xmas'] },
]

const LEFT = 41
const WIDE = 43
/** The board: a wooden edge, a cream face, and what is on it in the middle. */
const board = (y: number, page: Page): void => {
  const tall = page.length * 7 + 4
  put(LEFT, y, WIDE, tall, '#74492a')
  put(LEFT + 1, y + 1, WIDE - 2, tall - 2, '#f3e3bd')
  page.forEach((line, i) => write(LEFT + Math.floor((WIDE - widthOf(line)) / 2), y + 3 + i * 7, line, '#3d3b39'))
}
const tallOf = (page: Page): number => page.length * 7 + 4
const LASTS = { one: 100, two: 136 } as const
const nameOf = ({ pages }: Sign): string => `Puts up a sign: ${pages.map(page => page?.join(' ')).join(' / ')}`
/** All of them, as something to pass the time with. */
export const POSTS: readonly (Pastime & { isLate?: boolean })[] = SIGNS.map(sign => {
  const { pages: [first, second], when, isLate } = sign
  const lasts = second === undefined ? LASTS.one : LASTS.two
  const tallest = Math.max(tallOf(first), second === undefined ? 0 : tallOf(second))
  const turns = 66

  return {
    name: nameOf(sign),
    lasts,
    ...(when && { when }),
    ...(isLate === true && { isLate }),
    draw: t => {
      const up = during(t, 1, lasts - 1, 22)
      const isGrinning = isIn(t, 34, 46) || (second !== undefined && isIn(t, turns + 12, turns + 28)) || (second === undefined && isIn(t, 62, 76))
      him({ right: 5 * during(t, 16, lasts - 18, 6), ex: isIn(t, 6, lasts - 8) && !isGrinning ? 3 : 0, look: isGrinning ? 'happy' : 'open' })
      thing(() => {
        const sunk = Math.round((1 - up) * 50 * 2) / 2
        const top = 4 + sunk
        put(LEFT + 20, top + Math.floor(tallest / 2), 3, 50, '#a8713f')
        if (second === undefined) return board(top + Math.floor((tallest - tallOf(first)) / 2), first)
        // The next one comes down over the last like a blind.
        const down = Math.round(during(t, turns, lasts + 40, 14) * (tallest + 2))
        const [a, b] = [first, second].map(page => top + Math.floor((tallest - tallOf(page)) / 2)) as [number, number]
        if (down <= 0) return board(a, first)
        within(LEFT, top + down, LEFT + WIDE, 60, () => board(a, first))
        within(LEFT, -20, LEFT + WIDE, top + down, () => board(b, second))
      }, 50)
    },
  }
})
