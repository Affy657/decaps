import { Copy, Share } from 'lucide-react'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { beerLinkPath } from '@/shared/paths'
import { canShare, useCopy, useShare } from '@/shared/useLinkSharing'
import styles from './ActionsMenu.module.css'

type ShareBeerProps = {
  readonly beer: { readonly id: string; readonly name: string }
}

export function ShareBeer({ beer }: ShareBeerProps) {
  const { profileLink } = useTexts()
  const address = new URL(beerLinkPath(beer.id), window.location.origin).href
  const sharing = useShare({ title: beer.name, address })
  const copying = useCopy(address)
  return (
    <>
      {canShare() && (
        <Button variant="secondary" fullWidth onClick={() => sharing.mutate()}>
          <Share className={styles.icon} aria-hidden="true" />
          {profileLink.send}
        </Button>
      )}
      {(!canShare() || sharing.isError) && (
        <div>
          <Button variant="secondary" fullWidth onClick={() => copying.mutate()}>
            <Copy className={styles.icon} aria-hidden="true" />
            {profileLink.copy}
          </Button>
          <output className={styles.answer}>
            {copying.isSuccess && profileLink.copied}
            {copying.isError && profileLink.invitationNotCopied}
          </output>
        </div>
      )}
    </>
  )
}
