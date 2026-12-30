import { Share } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useMyInvitation } from '@/features/account/useMyInvitation'
import { Button } from '@/shared/components/Button/Button'
import { Chip } from '@/shared/components/Chip/Chip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { profileLinkPath } from '@/shared/paths'
import { InvitationCode, ProfileCode } from './LinkCodes'
import { MissingInvitation } from './MissingInvitation'
import styles from './ShareProfile.module.css'
import { canShare, useShare } from '@/shared/useLinkSharing'
import { useScreenAwake } from '@/shared/useScreenAwake'

function SendButton({ address }: { readonly address: string }) {
  const { common, profileLink } = useTexts()
  const sharing = useShare({ title: common.appName, address })
  return (
    <Button fullWidth onClick={() => sharing.mutate()}>
      <Share aria-hidden="true" />
      {profileLink.send}
    </Button>
  )
}

const sendButtonFor = (address: string | undefined) =>
  canShare() && address !== undefined ? <SendButton address={address} /> : undefined

const withInvitation = (profileAddress: string, invitation: string | undefined) =>
  invitation === undefined
    ? undefined
    : `${profileAddress}?${new URLSearchParams({ invitation }).toString()}`

type SharingSheetProps = {
  readonly username: string
  readonly backLabel: string
  readonly open: boolean
  readonly isInvitation: boolean
  readonly onChoose: (isInvitation: boolean) => void
  readonly onClose: () => void
}

function SharingSheet(props: SharingSheetProps) {
  const { username, backLabel, open, isInvitation, onChoose, onClose } = props
  const { common, profileLink } = useTexts()
  const invitation = useMyInvitation({ enabled: open })
  useScreenAwake(open)
  const profileAddress = new URL(profileLinkPath(username), window.location.origin).href
  const shared = isInvitation
    ? {
        title: profileLink.invitationTitle,
        info: {
          title: profileLink.invitationTitle,
          text: profileLink.inviteText,
        },
        address: withInvitation(profileAddress, invitation.data),
      }
    : { title: profileLink.sheetTitle, address: profileAddress }

  return (
    <Sheet
      open={open}
      title={shared.title}
      info={shared.info}
      closeLabel={common.close}
      onClose={onClose}
      footer={sendButtonFor(shared.address)}
    >
      <div className={styles.choices}>
        <fieldset className={styles.kinds} aria-label={profileLink.kinds}>
          <Chip selected={!isInvitation} onClick={() => onChoose(false)}>
            {profileLink.mine}
          </Chip>
          <Chip selected={isInvitation} onClick={() => onChoose(true)}>
            {profileLink.invite}
          </Chip>
        </fieldset>
        {shared.address === undefined && <MissingInvitation invitation={invitation} />}
        {shared.address !== undefined && isInvitation && (
          <InvitationCode address={shared.address} />
        )}
        {!isInvitation && <ProfileCode address={profileAddress} username={username} />}
        <Button variant="ghost" onClick={onClose}>
          {backLabel}
        </Button>
      </div>
    </Sheet>
  )
}

type ShareProfileProps = {
  readonly username: string
  readonly backLabel?: string
  readonly button?: ReactNode
}

export function ShareProfile({ username, backLabel, button }: ShareProfileProps) {
  const { profileLink } = useTexts()
  const [open, setOpen] = useState(false)
  const [isInvitation, setIsInvitation] = useState(false)

  const start = () => {
    setIsInvitation(false)
    setOpen(true)
  }

  return (
    <>
      {button === undefined ? (
        <IconButton
          icon={Share}
          ariaLabel={profileLink.share}
          variant="highlighted"
          onClick={start}
        />
      ) : (
        <Button fullWidth onClick={start}>
          <Share aria-hidden="true" />
          {button}
        </Button>
      )}
      <SharingSheet
        username={username}
        backLabel={backLabel ?? profileLink.back}
        open={open}
        isInvitation={isInvitation}
        onChoose={setIsInvitation}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
