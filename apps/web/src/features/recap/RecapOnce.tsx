import { RecapWindow } from './RecapWindow'
import { useRecap } from './useRecap'

export function RecapOnce({ isDue }: { readonly isDue: boolean }) {
  const { shown, uncap, close } = useRecap(isDue)
  return shown !== null && <RecapWindow {...shown} onUncap={uncap} onClose={close} />
}
