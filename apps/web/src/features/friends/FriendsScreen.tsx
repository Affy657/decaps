import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { Screen } from '@/shared/page/Screen'
import { PATHS } from '@/shared/paths'
import { ShareMyLink } from './ShareMyLink'

export function FindFriendButton() {
  const { friends } = useTexts()
  const navigate = useNavigate()
  return (
    <IconButton
      icon={Search}
      ariaLabel={friends.find}
      variant="highlighted"
      onClick={() => void navigate(PATHS.findFriend)}
    />
  )
}

export function FriendsScreen({ children }: { readonly children: ReactNode }) {
  const { friends } = useTexts()
  return (
    <Screen
      title={friends.title}
      aside={
        <>
          <FindFriendButton />
          <ShareMyLink />
          <NotificationBell />
        </>
      }
    >
      {children}
    </Screen>
  )
}
