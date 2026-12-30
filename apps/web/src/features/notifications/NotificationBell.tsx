import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './NotificationBell.module.css'
import { useNewNotifications } from './useReceivedNotifications'

const HIGHEST_SHOWN = 9

export function NotificationBell() {
  const { notifications } = useTexts()
  const navigate = useNavigate()
  const count = useNewNotifications()
  return (
    <div className={styles.bell}>
      <IconButton
        icon={Bell}
        ariaLabel={count === 0 ? notifications.title : notifications.fresh(count)}
        variant="highlighted"
        onClick={() => void navigate(PATHS.notifications)}
      />
      {count > 0 && (
        <span className={styles.count} aria-hidden="true">
          <Cap tone="red">{count > HIGHEST_SHOWN ? `${HIGHEST_SHOWN}+` : count}</Cap>
        </span>
      )}
    </div>
  )
}
