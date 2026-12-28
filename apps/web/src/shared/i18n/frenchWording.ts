import { pluralsIn } from './plurals'

export const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })
export const dayFormat = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' })
export const numberFormat = new Intl.NumberFormat('fr-FR')
export const countOf = pluralsIn('fr-FR')
export const withFirst = (date: string) => date.replace(/^1 /, '1er ')
const STARTS_WITH_A_VOWEL = /^[aeiouhàâäéèêëîïôöùûüœæ]/i
export const ofMember = (name: string) =>
  STARTS_WITH_A_VOWEL.test(name) ? `d’${name}` : `de ${name}`
