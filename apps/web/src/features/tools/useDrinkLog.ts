import { useEffect, useState } from 'react'
import { keepDrinkLog, readDrinkLog, type DrinkLog, type DrunkBeer } from '@/shared/drinkLog'
import { vibrate } from '@/shared/feedback/vibrations'

const MINUTE_MS = 60_000

export function useNow(): number {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE_MS)
    return () => clearInterval(timer)
  }, [])
  return now
}

export function useDrinkLog() {
  const [log, setLog] = useState(readDrinkLog)
  const change = (changed: DrinkLog) => {
    keepDrinkLog(changed)
    setLog(changed)
  }
  return {
    log,
    weigh: (weight: number | null) => change({ ...log, weight }),
    add: (drink: DrunkBeer) => {
      change({
        ...log,
        drinks: [...log.drinks, drink].toSorted((one, other) => other.drunkAt - one.drunkAt),
      })
    },
    remove: (removed: DrunkBeer) => {
      vibrate('removed')
      change({ ...log, drinks: log.drinks.filter((drink) => drink !== removed) })
    },
  }
}
