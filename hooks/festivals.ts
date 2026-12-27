/**
 * Which days are special: the public holidays of Vietnam, Singapore, Malaysia (the federal ones) and China, the big festivals
 * around them, and a few days that are only for fun. Nothing is looked up online: it all comes from the computer's own clock.
 */

export type Festival =
  | 'newyear' | 'eve' | 'thaipusam' | 'kitchen' | 'tet' | 'cny' | 'lanterns' | 'valentine' | 'women' | 'pi' | 'raya' | 'fools' | 'goodfriday' | 'easter' | 'qingming'
  | 'hung' | 'reunification' | 'labour' | 'vesak' | 'haji' | 'children' | 'muharram' | 'agong' | 'dragonboat' | 'martyrs' | 'cats' | 'qixi' | 'sgday' | 'maulid' | 'vulan'
  | 'merdeka' | 'vnday' | 'teachers' | 'programmers' | 'moon' | 'malaysiaday' | 'pirates' | 'cnday' | 'deepavali' | 'halloween' | 'culture' | 'solstice' | 'xmas'

/** Days of remembrance and prayer: no jokes on them. */
const QUIET: readonly Festival[] = ['goodfriday', 'qingming', 'martyrs']
export const isQuiet = (festivals: readonly Festival[]): boolean => festivals.some(name => QUIET.includes(name))
/** What may be kept on such a day as well, if they fall together. */
const SOBER: readonly Festival[] = ['hung', 'vesak', 'muharram', 'maulid']

/**
 * The days that move, as month and day. For 2027 they are the official ones: the Ministry of Manpower's for Singapore, the
 * federal gazette's for Malaysia, the State Council's for China and the government's for Vietnam. The later years are worked
 * out from the moon and the sun. There, the Muslim and Hindu days are estimates, and may turn out a day off once they are
 * announced: `raya`, `haji`, `muharram`, `maulid`, `thaipusam`, `vesak` and `deepavali`. Tet and Chinese New Year are two days
 * because Vietnam and China are an hour apart, which now and then puts a new moon on different dates, as in 2030.
 */
type Moving = 'kitchen' | 'tet' | 'cny' | 'thaipusam' | 'raya' | 'goodfriday' | 'qingming' | 'hung' | 'vesak' | 'haji' | 'muharram' | 'dragonboat' | 'qixi' | 'maulid' | 'vulan' | 'moon' | 'deepavali' | 'solstice'
export const MOVING: Readonly<Record<number, Readonly<Record<Moving, number>>>> = {
  2027: { thaipusam: 122, kitchen: 130, tet: 206, cny: 206, raya: 310, goodfriday: 326, qingming: 405, hung: 416, haji: 517, vesak: 520, muharram: 606, dragonboat: 609, qixi: 808, maulid: 815, vulan: 816, moon: 915, deepavali: 1028, solstice: 1222 },
  2028: { thaipusam: 210, kitchen: 119, tet: 126, cny: 126, raya: 227, goodfriday: 414, qingming: 404, hung: 404, haji: 506, vesak: 509, muharram: 525, dragonboat: 528, qixi: 826, maulid: 804, vulan: 903, moon: 1003, deepavali: 1017, solstice: 1221 },
  2029: { thaipusam: 130, kitchen: 206, tet: 213, cny: 213, raya: 215, goodfriday: 330, qingming: 404, hung: 423, haji: 425, vesak: 528, muharram: 514, dragonboat: 616, qixi: 816, maulid: 725, vulan: 824, moon: 922, deepavali: 1105, solstice: 1221 },
  2030: { thaipusam: 119, kitchen: 126, tet: 202, cny: 203, raya: 205, goodfriday: 419, qingming: 405, hung: 412, haji: 414, vesak: 517, muharram: 503, dragonboat: 605, qixi: 805, maulid: 714, vulan: 813, moon: 912, deepavali: 1026, solstice: 1222 },
  2031: { thaipusam: 207, kitchen: 116, tet: 123, cny: 123, raya: 125, goodfriday: 411, qingming: 405, hung: 401, haji: 403, vesak: 507, muharram: 423, dragonboat: 624, qixi: 824, maulid: 703, vulan: 901, moon: 1001, deepavali: 1113, solstice: 1222 },
}
/** How many days before and after its date each of them goes on. */
const AROUND: Readonly<Record<Moving, readonly [number, number]>> = {
  kitchen: [0, 0], tet: [2, 6], cny: [1, 14], thaipusam: [0, 0], raya: [1, 6], goodfriday: [0, 0], qingming: [0, 0], hung: [0, 0], vesak: [0, 0], haji: [0, 1], muharram: [0, 0],
  dragonboat: [1, 0], qixi: [0, 0], maulid: [0, 0], vulan: [0, 0], moon: [3, 0], deepavali: [2, 1], solstice: [0, 0],
}

/** The days that don't move, from and to, as month and day. */
const FIXED: readonly (readonly [Festival, number, number])[] = [
  ['newyear', 101, 107], ['valentine', 214, 214], ['women', 308, 308], ['pi', 314, 314], ['fools', 401, 401], ['reunification', 430, 430], ['labour', 501, 501], ['children', 601, 601],
  ['martyrs', 727, 727], ['cats', 808, 808], ['sgday', 807, 809], ['merdeka', 830, 831], ['vnday', 901, 903], ['teachers', 910, 910], ['malaysiaday', 916, 916], ['pirates', 919, 919], ['cnday', 1001, 1007],
  ['women', 1020, 1020], ['halloween', 1025, 1031], ['teachers', 1120, 1120], ['culture', 1124, 1124], ['xmas', 1201, 1227], ['eve', 1231, 1231],
]

const DAY = 86_400_000
/** Whole days, whatever the clocks do in summer. */
const dayNumber = (year: number, monthDay: number): number => Math.round(Date.UTC(year, Math.floor(monthDay / 100) - 1, monthDay % 100) / DAY)

/** What there is to celebrate on a day, on the computer's own calendar. On a quiet day there is nothing merry. */
export const festivalsOn = (date: Date): readonly Festival[] => {
  const year = date.getFullYear()
  const monthDay = (date.getMonth() + 1) * 100 + date.getDate()
  const today = dayNumber(year, monthDay)
  const moving = MOVING[year]
  const found: Festival[] = FIXED.filter(([, from, to]) => monthDay >= from && monthDay <= to).map(([name]) => name)
  if (moving !== undefined) {
    ;(Object.keys(AROUND) as Moving[]).forEach(name => {
      const off = today - dayNumber(year, moving[name])
      if (off >= -AROUND[name][0] && off <= AROUND[name][1]) found.push(name)
    })
    // The fifteenth night of the first month, and Easter Sunday.
    if (today === dayNumber(year, moving.cny) + 14) found.push('lanterns')
    if (today === dayNumber(year, moving.goodfriday) + 2) found.push('easter')
  }
  // The first Monday in June, and the 256th day of the year.
  if (date.getMonth() === 5 && date.getDay() === 1 && date.getDate() <= 7) found.push('agong')
  if (today - dayNumber(year, 101) === 255) found.push('programmers')

  return [...new Set(isQuiet(found) ? found.filter(name => QUIET.includes(name) || SOBER.includes(name)) : found)]
}
