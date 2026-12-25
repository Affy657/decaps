import { Copy } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { QrCode } from '@/shared/components/QrCode/QrCode'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './LinkCodes.module.css'
import { useCopy } from '@/shared/useLinkSharing'

type CopyAnswerProps = {
  readonly copying: ReturnType<typeof useCopy>
  readonly copied: string
  readonly notCopied: string
}

function CopyAnswer({ copying: { status }, copied, notCopied }: CopyAnswerProps) {
  const answer = useRef<HTMLOutputElement>(null)
  useEffect(() => {
    if (status === 'success' || status === 'error') {
      answer.current?.scrollIntoView({ block: 'nearest' })
    }
  }, [status])
  return (
    <output ref={answer} className={styles.answer}>
      {status === 'success' && copied}
      {status === 'error' && notCopied}
    </output>
  )
}

type ProfileCodeProps = {
  readonly address: string
  readonly username: string
}

export function ProfileCode({ address, username }: ProfileCodeProps) {
  const { profileLink } = useTexts()
  const copying = useCopy(address)
  return (
    <>
      <QrCode value={address} ariaLabel={profileLink.code} />
      <Card>
        <div className={styles.link}>
          <span className={styles.address}>{`${window.location.host}/${username}`}</span>
          <IconButton
            icon={Copy}
            ariaLabel={profileLink.copy}
            variant="highlighted"
            onClick={() => copying.mutate()}
          />
        </div>
      </Card>
      <CopyAnswer copying={copying} copied={profileLink.copied} notCopied={profileLink.notCopied} />
    </>
  )
}

export function InvitationCode({ address }: { readonly address: string }) {
  const { profileLink } = useTexts()
  const copying = useCopy(address)
  return (
    <>
      <QrCode value={address} ariaLabel={profileLink.invitationCode} />
      <Button variant="secondary" fullWidth onClick={() => copying.mutate()}>
        <Copy aria-hidden="true" />
        {profileLink.copy}
      </Button>
      <CopyAnswer
        copying={copying}
        copied={profileLink.invitationCopied}
        notCopied={profileLink.invitationNotCopied}
      />
    </>
  )
}
