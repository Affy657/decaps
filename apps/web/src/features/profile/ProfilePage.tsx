import { Settings2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import { Badge } from '@/shared/components/Badge/Badge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './ProfilePage.module.css'

export function ProfilePage() {
  const texts = useTexts()
  const navigate = useNavigate()
  const { data: profile } = useProfile()
  if (!profile) return null

  return (
    <main className={styles.page}>
      <PageHeader title={profile.username}>
        <IconButton
          icon={Settings2}
          ariaLabel={texts.settings.title}
          variant="highlighted"
          onClick={() => void navigate(PATHS.settings)}
        />
      </PageHeader>
      <div className={styles.badge}>
        <Bubbles />
        <Badge color={profile.badgeColor}>{initialOf(profile.username)}</Badge>
        <p className={styles.since}>{texts.profile.memberSince(new Date(profile.memberSince))}</p>
      </div>
    </main>
  )
}
