import { keep, readKept } from '@/shared/storage'
import { knownPasskey } from './knownPasskey'

const OFFER = 'passkey-offer'
const DUE = 'due'
const CLOSED = 'closed'

export const isPasskeyOfferDue = () => readKept(OFFER) === DUE && knownPasskey() === null

export const closePasskeyOffer = () => keep(OFFER, CLOSED)

export function expectPasskeyOffer(): void {
  if (readKept(OFFER) !== CLOSED && knownPasskey() === null) keep(OFFER, DUE)
}
