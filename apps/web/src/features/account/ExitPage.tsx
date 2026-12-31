import { Copy, ExternalLink } from 'lucide-react'
import { useLocation, useParams } from 'react-router'
import { Badge } from '@/shared/components/Badge/Badge'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { isApplePhone } from '@/shared/applePhone'
import { initialOf } from '@/shared/domain/member'
import { focusOnMount } from '@/shared/focusOnMount'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { useSimulation } from '@/shared/simulation/useSimulation'
import { useCopy } from '@/shared/useLinkSharing'
import { chooseEmbeddedBrowser } from './embeddedBrowser'
import styles from './ExitPage.module.css'
import { readInvitation } from './invitation'
import { NumberedSteps } from './NumberedSteps'
import offer from './offer.module.css'
import { usePublicProfile } from './usePublicProfile'
import { useRetained } from './useRetained'
import { embeddingApp, wayOutTo } from './wayOut'

const APP_ICON = '/icon-192.png'

function InviterOrApp() {
  const { username } = useParams()
  const { data: inviter, isPending } = usePublicProfile(username)
  if (inviter !== undefined) {
    return (
      <Badge color={inviter.badgeColor} tier={inviter.tier}>
        {initialOf(inviter.username)}
      </Badge>
    )
  }
  if (username !== undefined && isPending) {
    return (
      <Ghosts>
        <GhostBadge />
      </Ghosts>
    )
  }
  return <img className={styles.app} src={APP_ICON} alt="" />
}

function CopyLink({ address, isApple }: { readonly address: string; readonly isApple: boolean }) {
  const { exit } = usePageTexts()
  const { status, mutate } = useCopy(address)
  return (
    <>
      <Button variant="secondary" fullWidth onClick={() => mutate()}>
        <Copy aria-hidden="true" />
        {exit.copy}
      </Button>
      <output className={styles.answer}>
        {status === 'success' && exit.copied(isApple)}
        {status === 'error' && exit.notCopied}
      </output>
    </>
  )
}

export function ExitPage({ onStay }: { readonly onStay: () => void }) {
  const { exit } = usePageTexts()
  const { common } = useTexts()
  const { pathname, search } = useLocation()
  const isSimulated = useSimulation() !== null
  const { isRetained, leave, forget } = useRetained()
  const app = embeddingApp()
  const isApple = isApplePhone()
  const address = `${window.location.origin}${pathname}${search}`

  const stay = () => {
    chooseEmbeddedBrowser()
    onStay()
  }

  return (
    <main className={styles.page}>
      <MessageScreen
        title={exit.title}
        titleRef={focusOnMount}
        description={exit.reason(app, readInvitation() !== null)}
        picture={
          <div className={styles.picture}>
            <InviterOrApp />
          </div>
        }
      >
        <ButtonLink to={isSimulated ? pathname : wayOutTo(address)} onClick={leave}>
          <ExternalLink aria-hidden="true" />
          {exit.open(isApple)}
        </ButtonLink>
        <CopyLink address={address} isApple={isApple} />
        <Button variant="ghost" onClick={stay}>
          {exit.stay}
        </Button>
      </MessageScreen>
      <Sheet
        open={isRetained}
        title={exit.retained(app)}
        closeLabel={common.close}
        onClose={forget}
      >
        <div className={offer.content}>
          <NumberedSteps steps={exit.steps(app, isApple)} />
          <CopyLink address={address} isApple={isApple} />
        </div>
      </Sheet>
    </main>
  )
}
