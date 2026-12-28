const DAY = 24 * 60 * 60 * 1000
const DAYS_IN_A_WEEK = 7

const startOfDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())

export function dayInSentenceIn(locale: string) {
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long' })
  const day = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long' })
  const dayAndYear = new Intl.DateTimeFormat(locale, { dateStyle: 'long' })

  return (date: Date, now: Date) => {
    const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / DAY)
    if (daysAgo <= 1) return relative.format(-daysAgo, 'day')
    if (daysAgo < DAYS_IN_A_WEEK) return weekday.format(date)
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
