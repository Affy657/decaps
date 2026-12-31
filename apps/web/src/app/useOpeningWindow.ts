import { useState } from 'react'
import { isInstallationOfferDue } from '@/features/account/installationOffer'
import { isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import {
  useIsNewCounted,
  useNewNotifications,
} from '@/features/notifications/useReceivedNotifications'
import { useHasReadEveryStrike } from '@/features/strikes/useStrikes'

type OpeningWindow = 'recap' | 'offer'

const isOfferDue = () => isInstallationOfferDue() || isPasskeyOfferDue()

export function useOpeningWindow(): OpeningWindow | null {
  const [chosen, setChosen] = useState<OpeningWindow | null>(null)
  const hasReadEveryStrike = useHasReadEveryStrike()
  const isCounted = useIsNewCounted()
  const hasNews = useNewNotifications() > 0
  if (chosen === null && hasReadEveryStrike && isCounted) {
    setChosen(!hasNews && isOfferDue() ? 'offer' : 'recap')
  }
  return chosen
}
