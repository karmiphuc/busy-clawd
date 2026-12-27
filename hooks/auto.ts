import type { Everyone, Look } from '../types'
import { CREWS } from './crews'
import { festivalsOn, isQuiet } from './festivals'
import type { Festival } from './festivals'
import { isSameLook, NOTHING } from './wardrobe'

/**
 * What they put on by themselves, when nobody has picked anything for them: he goes by the clock and the calendar of the
 * computer he is on, and by luck, so that he is never quite the same twice. Anyone who was dressed in the wardrobe keeps that on.
 */

// ---- When he wears what: change these to suit your own hours ----

/** The days he works, from 0 for Sunday to 6 for Saturday, and the hours, from the first up to but not including the last. */
export const WORKING = { days: [1, 2, 3, 4, 5], from: 9, to: 18 } as const
/** The hours he is in his pyjamas, every day of the week. They go on past midnight. */
export const LATE = { from: 22, to: 7 } as const

/** Whether an hour is in a stretch of the day, which may go on past midnight. */
const isWithin = (hour: number, { from, to }: { from: number; to: number }): boolean => (from <= to ? hour >= from && hour < to : hour >= from || hour < to)
export const outfitAt = (now: Date): 'suit' | 'pyjamas' | undefined => {
  const hour = now.getHours()
  if (isWithin(hour, LATE)) return 'pyjamas'

  return (WORKING.days as readonly number[]).includes(now.getDay()) && isWithin(hour, WORKING) ? 'suit' : undefined
}
/** What kind of day it is, and what time of it. While `key` stays the same nobody has a reason to change. */
export type Day = { key: string; base: 'suit' | 'pyjamas' | undefined; festivals: readonly Festival[] }
export const dayAt = (now: Date): Day => {
  const base = outfitAt(now)
  const festivals = festivalsOn(now)

  return { key: [base, now.getFullYear(), ...festivals].join(), base, festivals }
}

// ---- What there is to choose from ----

const crew = (...names: readonly string[]): readonly Everyone[] => names.flatMap(name => (Object.hasOwn(CREWS, name) ? [CREWS[name] as Everyone] : []))
/** One thing for his head or his face, over whatever he has on already. */
type Extra = Omit<Look, 'clothes'>
/** Teams for a day, or else things to wear for it over his usual clothes, with the same for his minis. */
type Party = { teams?: readonly Everyone[]; extras?: readonly Extra[] }
const FLOWERS: Party = { extras: [{ hat: 'flower' }, { hat: 'rose' }, { hat: 'rose', accessory: 'cheeks' }, { hat: 'bow', accessory: 'cheeks' }, { hat: 'lotus' }] }
const BERETS: Party = { extras: [{ hat: 'graduate', accessory: 'glasses' }, { hat: 'graduate', accessory: 'monocleChain' }, { hat: 'books' }, { hat: 'graduate' }] }
const LANTERNS: Party = { extras: [{ hat: 'songkok' }, { hat: 'songkok', accessory: 'glasses' }] }
const LILIES: Party = { extras: [{ hat: 'lily' }, {}] }
const PARTIES: Readonly<Record<Festival, Party>> = {
  newyear: { teams: crew('party') },
  eve: { teams: crew('gentlemen'), extras: [{ hat: 'party' }, { hat: 'party', accessory: 'stars' }, { hat: 'top', accessory: 'monocleGlass' }] },
  thaipusam: { teams: crew('deepavali'), extras: [{ hat: 'flower' }] },
  kitchen: { teams: crew('tet', 'kitchen') },
  tet: { teams: crew('tet') },
  cny: { teams: crew('lunar') },
  lanterns: { teams: crew('lunar', 'moon') },
  valentine: { extras: [{ accessory: 'hearts' }, { hat: 'rose', accessory: 'hearts' }, { hat: 'rose', accessory: 'cheeks' }, { hat: 'bow', accessory: 'hearts' }] },
  women: FLOWERS,
  pi: { extras: [{ hat: 'pie' }, { hat: 'pie', accessory: 'glasses' }, { hat: 'chef', accessory: 'moustache' }] },
  raya: { teams: crew('raya') },
  fools: { teams: crew('ducks', 'farm'), extras: [{ accessory: 'disguise' }, { hat: 'propeller', accessory: 'disguise' }, { hat: 'duck', accessory: 'redNose' }, { hat: 'jester', accessory: 'redNose' }] },
  goodfriday: LILIES,
  easter: { teams: crew('moon'), extras: [{ hat: 'bunny' }, { hat: 'bunny', accessory: 'whiskers' }, { hat: 'egg' }] },
  qingming: LILIES,
  hung: { teams: crew('tet') },
  reunification: { teams: crew('vietnam') },
  labour: { teams: crew('site') },
  vesak: { extras: [{ hat: 'lotus' }] },
  haji: { teams: crew('raya') },
  children: { teams: crew('ducks'), extras: [{ hat: 'propeller' }, { hat: 'duck', accessory: 'cheeks' }, { hat: 'party', accessory: 'cheeks' }] },
  muharram: LANTERNS,
  agong: { teams: crew('malaysia', 'raya') },
  dragonboat: { extras: [{ hat: 'headband' }, { hat: 'headband', accessory: 'medal' }, { hat: 'sailor' }] },
  martyrs: LILIES,
  cats: { extras: [{ hat: 'cat', accessory: 'whiskers' }, { hat: 'cat', accessory: 'bell' }] },
  qixi: { extras: [{ accessory: 'hearts' }, { hat: 'rose', accessory: 'cheeks' }, { hat: 'flower', accessory: 'hearts' }] },
  sgday: { teams: crew('singapore') },
  maulid: LANTERNS,
  vulan: { extras: [{ hat: 'rose' }, { hat: 'lotus' }] },
  merdeka: { teams: crew('malaysia') },
  vnday: { teams: crew('vietnam') },
  teachers: BERETS,
  programmers: { teams: crew('lab'), extras: [{ hat: 'headphones', accessory: 'glasses' }, { hat: 'propeller', accessory: 'glasses' }, { hat: 'bulb', accessory: 'cinema' }] },
  moon: { teams: crew('moon') },
  malaysiaday: { teams: crew('malaysia') },
  pirates: { teams: crew('pirates') },
  cnday: { teams: crew('china') },
  deepavali: { teams: crew('deepavali') },
  halloween: { teams: crew('halloween', 'halloween', 'wizards', 'pirates') },
  culture: { teams: crew('tet') },
  solstice: { extras: [{ hat: 'beanie' }, { hat: 'beanie', accessory: 'scarf' }] },
  xmas: { teams: crew('workshop', 'workshop', 'snow'), extras: [{ hat: 'santa' }, { hat: 'antlers', accessory: 'redNose' }, { hat: 'elf' }] },
}
const OFFICE: readonly Extra[] = [{}, {}, { accessory: 'monocleChain' }, { accessory: 'monocleGlass' }, { accessory: 'glasses' }, { hat: 'bowler' }, { hat: 'bowler', accessory: 'moustache' }, { hat: 'top', accessory: 'monocleGlass' }, { accessory: 'shades' }, { accessory: 'badge' }]
const BEDTIME: readonly Extra[] = [{}, {}, {}, { accessory: 'glasses' }, { hat: 'sprout' }, { hat: 'duck' }, { accessory: 'cheeks' }]
/** On a day off he may as well stay as he is. */
const CASUAL: readonly Look[] = [
  {}, {}, { clothes: 'hawaii', accessory: 'shades' }, { clothes: 'hawaii', hat: 'duck', accessory: 'shades' }, { clothes: 'hoodie' }, { clothes: 'hoodie', hat: 'headphones' }, { clothes: 'breton', hat: 'beret' }, { clothes: 'breton', hat: 'beret', accessory: 'moustache' },
  { clothes: 'dungarees', hat: 'straw' }, { clothes: 'dungarees', hat: 'propeller' }, { hat: 'chef', accessory: 'moustache' }, { hat: 'sprout' }, { hat: 'frog' }, { accessory: 'cinema' }, { accessory: 'stars' }, { hat: 'cat', accessory: 'whiskers' }, { hat: 'flower' }, { clothes: 'karate', hat: 'headband' }, { accessory: 'bird' },
]
/** Hats and glasses for a mini on any day, most of them with nothing else on. */
const CUTE: readonly Look[] = [
  { hat: 'bowler' }, { hat: 'cap', accessory: 'glasses' }, { hat: 'top', accessory: 'monocleGlass' }, { hat: 'beanie' }, { hat: 'party' }, { hat: 'crown' }, { hat: 'graduate', accessory: 'glasses' }, { hat: 'propeller' }, { hat: 'cowboy' }, { hat: 'cat', accessory: 'whiskers' },
  { hat: 'duck' }, { hat: 'sprout' }, { hat: 'bow' }, { hat: 'flower' }, { hat: 'headphones', accessory: 'glasses' }, { hat: 'chef' }, { hat: 'beret', accessory: 'shades' }, { hat: 'frog' }, { hat: 'mushroom' }, { hat: 'antennae' }, { hat: 'bunny' }, { accessory: 'stars' }, { accessory: 'hearts' }, { hat: 'conical' },
  { hat: 'straw', clothes: 'dungarees' }, { clothes: 'hoodie', accessory: 'cinema' }, { clothes: 'raincoat' }, { clothes: 'breton', hat: 'beret' }, { hat: 'elf' }, { hat: 'egg' },
]

type Luck = () => number
const any = <T,>(list: readonly T[], luck: Luck): T | undefined => list[Math.floor(luck() * list.length)]
/** Five from a list, all different while there are enough of them. */
const five = (list: readonly Look[], luck: Luck): Everyone['minis'] => {
  const left = [...list]
  const next = (): Look => (left.length === 0 ? any(list, luck) : left.splice(Math.floor(luck() * left.length), 1)[0]) ?? NOTHING

  return [next(), next(), next(), next(), next()]
}
/** Each number of a year on a mini's head, so that the first four spell it: the first stands next to him, and has the last. */
const spelled = (year: number, [, , , , last]: Everyone['minis']): Everyone['minis'] => {
  const [a = '', b = '', c = '', d = ''] = String(year)

  return [{ hat: `number${d}` }, { hat: `number${c}` }, { hat: `number${b}` }, { hat: `number${a}` }, last]
}
/** How often it is a day out on the road for all of them, rather than one in a suit. */
const RIDES = 0.2
/** Puts everyone in something for a day. `luck` answers a number from 0 up to 1, and another each time. */
export const dressFor = ({ base, festivals }: Day, luck: Luck = Math.random, year = new Date().getFullYear()): Everyone => {
  const clothes: Look = base === undefined ? NOTHING : { clothes: base }
  const teams = festivals.flatMap(name => PARTIES[name].teams ?? [])
  const extras = festivals.flatMap(name => PARTIES[name].extras ?? [])
  if (festivals.length === 0) {
    if (base === 'suit' && CREWS.riders !== undefined && luck() < RIDES) return { him: CREWS.riders.him, minis: CREWS.riders.minis }
    // Now and then all of them agree on something.
    const together = base === undefined && luck() < 0.2 ? any(Object.values(CREWS), luck) : undefined
    if (together !== undefined) return { him: together.him, minis: together.minis }

    return { him: base === undefined ? (any(CASUAL, luck) ?? NOTHING) : { ...clothes, ...any(base === 'suit' ? OFFICE : BEDTIME, luck) }, minis: five(CUTE, luck) }
  }
  const team = teams.length > 0 && (extras.length === 0 || luck() < 0.66) ? any(teams, luck) : undefined
  if (team === undefined) return { him: { ...clothes, ...any(extras, luck) }, minis: isQuiet(festivals) ? five(LILIES.extras ?? [], luck) : five([...extras, ...extras], luck) }
  const him = festivals.includes('newyear') && base === 'pyjamas' ? { ...team.him, ...clothes } : team.him

  // Never the same row twice, either, and in the first week they spell the year.
  return { him, minis: festivals.includes('newyear') ? spelled(year, team.minis) : five(team.minis, luck) }
}
/** Whoever has something on that was picked for them keeps it, and the others choose for themselves. */
export const together = (picked: Everyone, own: Everyone | undefined): Everyone => {
  if (own === undefined) return picked
  const [a, b, c, d, e] = picked.minis.map((look, i) => (isSameLook(look, NOTHING) ? (own.minis[i] ?? NOTHING) : look))

  return { him: isSameLook(picked.him, NOTHING) ? own.him : picked.him, minis: [a ?? NOTHING, b ?? NOTHING, c ?? NOTHING, d ?? NOTHING, e ?? NOTHING] }
}
