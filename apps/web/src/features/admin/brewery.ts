import type { BreweryDescription, BreweryEntry, Country } from '@/shared/api/client'
import { draftOfStory, onOneLine, storyOf, type StoryDraft } from './story'

const YEAR = /^[12]\d{3}$/
const LATEST_YEAR = 2099
const PLACE = /^(-?\d{1,2}(?:\.\d+)?)(?:\s*,\s*|\s+)(-?\d{1,3}(?:\.\d+)?)$/
const HIGHEST_LATITUDE = 90
const HIGHEST_LONGITUDE = 180

type Coordinates = NonNullable<BreweryDescription['coordinates']>

export type BreweryDraft = {
  readonly name: string
  readonly country: Country | null
  readonly city: string
  readonly foundedIn: string
  readonly coordinates: string
  readonly story: StoryDraft
}

export const EMPTY_BREWERY: BreweryDraft = {
  name: '',
  country: null,
  city: '',
  foundedIn: '',
  coordinates: '',
  story: draftOfStory(null),
}

const written = ({ latitude, longitude }: Coordinates) => `${latitude}, ${longitude}`

export const draftOfBrewery = (brewery: BreweryEntry): BreweryDraft => ({
  name: brewery.name,
  country: brewery.country,
  city: brewery.city ?? '',
  foundedIn: brewery.foundedIn?.toString() ?? '',
  coordinates: brewery.coordinates === null ? '' : written(brewery.coordinates),
  story: draftOfStory(brewery.story),
})

function yearOf(typed: string): number | null | undefined {
  const text = typed.trim()
  if (text === '') return null
  return YEAR.test(text) && Number(text) <= LATEST_YEAR ? Number(text) : undefined
}

function placeOf(typed: string): Coordinates | null | undefined {
  const text = typed.trim()
  if (text === '') return null
  const [, latitude, longitude] = (PLACE.exec(text) ?? []).map(Number)
  if (latitude === undefined || longitude === undefined) return undefined
  const exists = Math.abs(latitude) <= HIGHEST_LATITUDE && Math.abs(longitude) <= HIGHEST_LONGITUDE
  return exists ? { latitude, longitude } : undefined
}

export function breweryOf(draft: BreweryDraft): BreweryDescription | null {
  const { country } = draft
  const name = onOneLine(draft.name)
  const city = onOneLine(draft.city)
  const foundedIn = yearOf(draft.foundedIn)
  const coordinates = placeOf(draft.coordinates)
  const story = storyOf(draft.story)
  if (name === '' || country === null) return null
  if (foundedIn === undefined || coordinates === undefined || story === undefined) return null
  return { name, country, city: city === '' ? null : city, foundedIn, coordinates, story }
}
