import type { Country } from '../api/client'
import type { Texts } from './texts'

export const countryName = (country: Country, { countries }: Texts): string =>
  countries.of(country.toUpperCase()) ?? country
