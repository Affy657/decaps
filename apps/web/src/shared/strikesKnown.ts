import { forget, keep, readKept } from './storage'

export const STRIKES_KNOWN = 'strikes-known'
const KNOWN = 'yes'

export const areStrikesKnown = () => readKept(STRIKES_KNOWN) === KNOWN
export const rememberStrikes = () => keep(STRIKES_KNOWN, KNOWN)
export const forgetStrikes = () => forget(STRIKES_KNOWN)
