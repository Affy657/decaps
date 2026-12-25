import { UserPlus } from 'lucide-react'
import { Problem } from '@/features/account/Problem'
import { useMyInvitation } from '@/features/account/useMyInvitation'
import { Button } from '@/shared/components/Button/Button'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ShareProfile.module.css'
import { canShare, useLinkSharing } from './useLinkSharing'

function InviteButton({ address }: { readonly address: string }) {
  const { profileLink } = useTexts()
  const { copying, sharing } = useLinkSharing(address)
  return (
    <>
      <Button
        variant="secondary"
        fullWidth
        onClick={() => (canShare() ? sharing : copying).mutate()}
      >
        <UserPlus aria-hidden="true" />
        {profileLink.invite}
      </Button>
      <output className={styles.answer}>
        {copying.isSuccess && profileLink.invitationCopied}
        {copying.isError && profileLink.invitationNotCopied}
      </output>
    </>
  )
}

export function InviteFriend({ profileAddress }: { readonly profileAddress: string }) {
  const { common, profileLink } = useTexts()
  const { data: code, error, isFetching, refetch } = useMyInvitation()
  return (
    <section className={styles.choices}>
      <InfoBubble ariaLabel={common.about(profileLink.inviteTitle)} text={profileLink.inviteText}>
        <h3 className={styles.title}>{profileLink.inviteTitle}</h3>
      </InfoBubble>
      {code === undefined ? (
        <>
          <Problem error={error} />
          <Button variant="secondary" fullWidth loading={isFetching} onClick={() => void refetch()}>
            {error === null ? profileLink.invite : common.retry}
          </Button>
        </>
      ) : (
        <InviteButton
          address={`${profileAddress}?${new URLSearchParams({ invitation: code }).toString()}`}
        />
      )}
    </section>
  )
}
