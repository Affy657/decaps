import type { Scores } from '../api/client'
import { codeOf } from '../guards'

export type Statistic = keyof Scores

export const STATISTICS = [
  'beers',
  'formats',
  'level',
  'series',
  'breweries',
  'countries',
  'styles',
  'discoveries',
] as const satisfies readonly Statistic[]

export const isStatistic = codeOf<Statistic>({
  beers: true,
  formats: true,
  level: true,
  series: true,
  breweries: true,
  countries: true,
  styles: true,
  discoveries: true,
})
