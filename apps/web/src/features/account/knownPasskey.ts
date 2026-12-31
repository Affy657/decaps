import { currentSimulation } from '@/shared/simulation/simulation'
import { forget, keep, readKept } from '@/shared/storage'

const KNOWN_PASSKEY = 'passkey'

export const SIMULATED_PASSKEY = 'simulated'

export const canAskForPasskey = () =>
  currentSimulation() !== null || 'PublicKeyCredential' in window

export const knownPasskey = () => readKept(KNOWN_PASSKEY)

export const canUseKnownPasskey = () => canAskForPasskey() && knownPasskey() !== null

export const keepKnownPasskey = (credential: string) => keep(KNOWN_PASSKEY, credential)

export const forgetAnyKnownPasskey = () => forget(KNOWN_PASSKEY)

export function forgetKnownPasskey(credential: string): void {
  if (knownPasskey() === credential) forgetAnyKnownPasskey()
}
