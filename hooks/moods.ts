import type { Everyone } from '../types'
import { dayAt, dressFor, together } from './auto'
import type { Day } from './auto'
import { isQuiet } from './festivals'
import type { Live } from './motion'
import { isScreenAct } from './scenes'
import { CALM, PASTIMES } from './parties'
import { SNACKS } from './snacks'
import type { Snack } from './snacks'

/**
 * What he feels like: what to wear when nobody picked anything, something to eat when the work goes on and on, and how to
 * pass the time on a day like this. Kept beside his progress, which only gets to hear the outcome.
 */

export type Mood = {
  /** What was picked in his wardrobe, and what they chose themselves. Without a day they choose nothing. */
  picked: Everyone
  own?: Everyone
  day?: Day
  /** Tenths of a second until he looks at the clock again. */
  looksIn: number
  /** Tenths of a second he has been at his desk without a break, whether he gets hungry this time, for what, and how much of it is there. */
  load: number
  isHungry: boolean
  snack: Snack
  by: number
}
/** How often he looks at the clock, and how often he then feels like something else if he is only standing about. */
const LOOKS_EVERY = 100
const CHANGES = 0.025
/** And how often after some work. */
const AFTER_WORK = 0.3
/** How long he works before he gets hungry, how often he does at all, and how long that takes to come up. */
const HUNGRY = 200
const PECKISH = 0.7
const COMES = 1 / 12
/** On a festival there is more to do. */
const FESTIVE_GAP = 220
/** How often he puts up a sign, rather than anything else. */
const SIGNED = 0.3

const quiet = ({ day }: Mood): boolean => day !== undefined && isQuiet(day.festivals)
const wears = (live: Live, mood: Mood): void => {
  live.wants = together(mood.picked, mood.own)
}
/** Has them choose again: all of them, or only him while others are at work beside him. */
const choose = (live: Live, mood: Mood, now: Date, isForAll: boolean): void => {
  if (mood.day === undefined) return
  const own = dressFor(mood.day, Math.random, now.getFullYear())
  mood.own = isForAll || mood.own === undefined ? own : { him: own.him, minis: mood.own.minis }
  wears(live, mood)
}
/** Whether they choose for themselves was changed, or something was picked for them. */
export const picks = (live: Live, mood: Mood, picked: Everyone, isAuto: boolean, now = new Date()): void => {
  mood.picked = picked
  if (!isAuto) {
    delete mood.day
    delete mood.own
  } else if (mood.day === undefined) {
    mood.day = dayAt(now)
    choose(live, mood, now, true)
  }
  wears(live, mood)
}
export const newMood = (picked: Everyone): Mood => ({ picked, looksIn: LOOKS_EVERY, load: 0, isHungry: false, snack: 'ice', by: 0 })

/** Something to pass the time with: on a festival mostly what belongs to it, and on a quiet day nothing silly. */
export const pastimeFor = (mood: Mood, lately: readonly number[], luck = Math.random): number | undefined => {
  if (mood.day === undefined) return undefined
  const { festivals } = mood.day
  const all = PASTIMES.map((pastime, i) => ({ ...pastime, i })).filter(({ i }) => !lately.includes(i))
  const festive = all.filter(({ when }) => when?.some(name => festivals.includes(name)) === true)
  const usual = all.filter(({ when, name }) => when === undefined && (!quiet(mood) || CALM.includes(name)))
  // Now and then it is a sign, and one that sends you to bed only comes late.
  const isSign = ({ name }: { name: string }): boolean => name.startsWith('Puts up a sign')
  const signs = usual.filter(one => isSign(one) && (!('isLate' in one) || mood.day?.base === 'pyjamas'))
  const others = usual.filter(one => !isSign(one))
  const from = festive.length > 0 && luck() < 0.7 ? festive : signs.length > 0 && luck() < SIGNED ? signs : others

  return from[Math.floor(luck() * from.length)]?.i
}

/** A tenth of a second goes by. */
export const feel = (live: Live, mood: Mood, isStill: boolean, now: () => Date = () => new Date()): void => {
  const { day } = mood
  live.picks = day === undefined ? undefined : lately => pastimeFor(mood, lately)
  if (day === undefined) return
  const isAtWork = isScreenAct(live.scene) || live.scene === 'think'
  const isFree = live.scene === 'idle' && live.wanted === 'idle' && live.swap === undefined && live.idle === undefined && live.arriving === undefined
  if (--mood.looksIn <= 0) {
    mood.looksIn = LOOKS_EVERY
    const today = dayAt(now())
    if (today.key !== day.key) {
      mood.day = today
      choose(live, mood, now(), true)
    } else if (isFree && !isStill && !quiet(mood) && Math.random() < CHANGES) choose(live, mood, now(), live.helpers.length === 0)
  }
  // He gets up from his desk in something else now and then, as he is out of sight for a moment anyway.
  if (mood.load > 0 && !isAtWork && live.scene === 'done' && live.since === 0 && !quiet(mood) && Math.random() < AFTER_WORK) choose(live, mood, now(), live.helpers.length === 0)
  if (live.untilIdle > FESTIVE_GAP && day.festivals.length > 0 && !quiet(mood)) live.untilIdle = FESTIVE_GAP

  if (!isAtWork) Object.assign(mood, { load: 0, isHungry: Math.random() < PECKISH && !quiet(mood), snack: SNACKS.for(day.festivals) })
  else mood.load += 1
}
/** One frame of his snack coming or going. A message, another scene or something else to wear comes first. */
export const nibbles = (live: Live, mood: Mood, isStill: boolean): void => {
  const isEating = mood.isHungry && mood.load > HUNGRY && live.finishing === undefined && live.stop === undefined && live.show === undefined && live.swap === undefined && live.isChanging !== true
  mood.by = isStill ? Number(isEating) : Math.max(0, Math.min(1, mood.by + (isEating ? COMES : -COMES)))
}
/** What a drawing has to know of it. */
export const snackOf = (mood: Mood): { isPeckish: boolean; snack?: { what: Snack; by: number; t: number } } => ({
  isPeckish: mood.day !== undefined && !quiet(mood),
  ...(mood.by > 0 && { snack: { what: mood.snack, by: mood.by, t: mood.load - HUNGRY } }),
})
