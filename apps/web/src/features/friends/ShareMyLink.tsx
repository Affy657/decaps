import { useProfile } from '@/features/account/useProfile'
import { ShareProfile } from '@/features/profile/ShareProfile'
import { useTexts } from '@/shared/i18n/useTexts'

export function ShareMyLink({ button }: { readonly button?: string }) {
  const { friends } = useTexts()
  const { data: me } = useProfile()
  if (!me) return null
  return <ShareProfile username={me.username} backLabel={friends.backToFriends} button={button} />
}
