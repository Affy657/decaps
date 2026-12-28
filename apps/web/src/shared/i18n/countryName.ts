import type { Country } from '../api/client'
import type { Texts } from './texts'

export const countryName = (country: Country, { countries }: Texts): string =>
  countries.of(country.toUpperCase()) ?? country

type Place = {
  readonly city: string | null
  readonly country: Country
}

export function breweryPlace({ city, country }: Place, texts: Texts): string {
  const name = countryName(country, texts)
  return city === null ? name : texts.brewery.place(city, name)
}
