import { clsx } from 'clsx'
import { Pencil, Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import type { Profile, Tier } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import surfaceStyles from '@/styles/surface.module.css'
import { BadgeHeader } from './BadgeHeader'
import { MemberWords } from './MemberWords'
import styles from './ProfileHeader.module.css'
import { ShareProfile } from './ShareProfile'
import { TiltedBadge } from './TiltedBadge'

type ProfileHeaderProps = {
  readonly profile: Profile
  readonly tier: Tier | null
  readonly children: ReactNode
}

export function ProfileHeader({ profile, tier, children }: ProfileHeaderProps) {
  const texts = useTexts()
  const navigate = useNavigate()
  const { username, description } = profile
  return (
    <BadgeHeader
      start={<ShareProfile username={username} />}
      badge={
        <Link className={styles.badge} to={PATHS.editProfile} aria-label={texts.profile.edit}>
          <TiltedBadge member={{ ...profile, tier }} />
          <span className={clsx(surfaceStyles.raised, styles.edit)}>
            <Pencil className={styles.pencil} aria-hidden="true" />
          </span>
        </Link>
      }
      end={
        <>
          <NotificationBell />
          <IconButton
            icon={Settings2}
            ariaLabel={texts.settings.title}
            variant="highlighted"
            onClick={() => void navigate(PATHS.settings)}
          />
        </>
      }
    >
      <MemberWords username={username} description={description} />
      {children}
    </BadgeHeader>
  )
}
