import { pluralsIn } from './plurals'

export const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'long' })
export const dayFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'long' })
export const numberFormat = new Intl.NumberFormat('en-US')
export const countOf = pluralsIn('en-US')
