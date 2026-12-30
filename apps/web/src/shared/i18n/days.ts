const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const DAYS_IN_A_WEEK = 7

const startOfDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())

export const daysBetween = (date: Date, now: Date): number =>
  Math.round((startOfDay(now) - startOfDay(date)) / DAY)

export const isWithinAWeek = (date: Date, now: Date): boolean =>
  daysBetween(date, now) < DAYS_IN_A_WEEK

export function dayInSentenceIn(locale: string) {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const dayAndYear = new Intl.DateTimeFormat(locale, { dateStyle: 'long' })

  return (date: Date, now: Date) => {
    const daysAgo = daysBetween(date, now)
    if (daysAgo <= 1) return relative.format(-daysAgo, 'day')
    if (isWithinAWeek(date, now)) return weekday.format(date)
    return (date.getFullYear() === now.getFullYear() ? day : dayAndYear).format(date)
  }
}

export function dayNamesIn(locale: string) {
  const dayInSentence = dayInSentenceIn(locale)
  return (date: Date, now: Date) => {
    const name = dayInSentence(date, now)
    return `${name.charAt(0).toLocaleUpperCase(locale)}${name.slice(1)}`
  }
}

export function momentIn(locale: string) {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style: 'short' })
  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'short' })
  const dayInSentence = dayInSentenceIn(locale)

  return (date: Date, now: Date) => {
    const daysAgo = daysBetween(date, now)
    if (daysAgo > 1) return dayInSentence(date, now)
    const elapsed = now.getTime() - date.getTime()
    if (daysAgo === 1 || elapsed >= 2 * HOUR) return time.format(date)
    if (elapsed >= HOUR) return relative.format(-1, 'hour')
    if (elapsed >= MINUTE) return relative.format(-Math.floor(elapsed / MINUTE), 'minute')
    return relative.format(0, 'second')
  }
}
