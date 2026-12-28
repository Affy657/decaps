import type { BreweryDescription, BreweryEntry, Country } from '@/shared/api/client'
import { draftOfStory, onOneLine, storyOf, type StoryDraft } from './story'

const YEAR = /^[12]\d{3}$/
const LATEST_YEAR = 2099

export type BreweryDraft = {
  readonly name: string
  readonly country: Country | null
  readonly city: string
  readonly foundedIn: string
  readonly story: StoryDraft
}

export const EMPTY_BREWERY: BreweryDraft = {
  name: '',
  country: null,
  city: '',
  foundedIn: '',
  story: draftOfStory(null),
}

export const draftOfBrewery = (brewery: BreweryEntry): BreweryDraft => ({
  name: brewery.name,
  country: brewery.country,
  city: brewery.city ?? '',
  foundedIn: brewery.foundedIn?.toString() ?? '',
  story: draftOfStory(brewery.story),
})

function yearOf(typed: string): number | null | undefined {
  const text = typed.trim()
  if (text === '') return null
  return YEAR.test(text) && Number(text) <= LATEST_YEAR ? Number(text) : undefined
}

export function breweryOf(draft: BreweryDraft): BreweryDescription | null {
  const { country } = draft
  const name = onOneLine(draft.name)
  const city = onOneLine(draft.city)
  const foundedIn = yearOf(draft.foundedIn)
  const story = storyOf(draft.story)
  if (name === '' || country === null || foundedIn === undefined || story === undefined) return null
  return { name, country, city: city === '' ? null : city, foundedIn, story }
}
