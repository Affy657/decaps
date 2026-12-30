import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { SectionTabs } from '@/shared/components/SectionTabs/SectionTabs'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './FriendsScreen.module.css'
import { Screen } from './Screen'
import { ShareMyLink } from './ShareMyLink'

type FriendsScreenProps = {
  readonly aside?: ReactNode
  readonly children: ReactNode
}

export function FriendsScreen({ aside, children }: FriendsScreenProps) {
  const { activity, friends } = useTexts()
  const navigate = useNavigate()
  return (
    <Screen
      title={friends.title}
      aside={
        <div className={styles.buttons}>
          {aside}
          <IconButton
            icon={Search}
            ariaLabel={friends.find}
            variant="highlighted"
            onClick={() => void navigate(PATHS.findFriend)}
          />
          <ShareMyLink />
          <NotificationBell />
        </div>
      }
    >
      <SectionTabs
        ariaLabel={friends.title}
        tabs={[
          { to: PATHS.activity, name: activity.title },
          { to: PATHS.friends, name: friends.leaderboard },
        ]}
      />
      {children}
    </Screen>
  )
}
