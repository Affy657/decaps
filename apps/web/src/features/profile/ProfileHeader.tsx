import { Pencil, Settings2, Toolbox } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import type { Profile, Tier } from '@/shared/api/client'
import { MemberBadge } from '@/shared/components/Badge/MemberBadge'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { foamAtTop } from '@/shared/topOfScreen'
import { MemberWords } from './MemberWords'
import styles from './ProfileHeader.module.css'
import { ShareProfile } from './ShareProfile'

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
    <header className={styles.header}>
      <div ref={foamAtTop} className={styles.band}>
        <FoamBand />
      </div>
      <div className={styles.content}>
        <div className={styles.top}>
          <ShareProfile username={username} />
          <Link className={styles.badge} to={PATHS.editProfile} aria-label={texts.profile.edit}>
            <MemberBadge member={{ ...profile, tier }} />
            <span className={styles.edit}>
              <Pencil className={styles.pencil} aria-hidden="true" />
            </span>
          </Link>
          <div className={styles.places}>
            <IconButton
              icon={Settings2}
              ariaLabel={texts.settings.title}
              variant="highlighted"
              onClick={() => void navigate(PATHS.settings)}
            />
            <IconButton
              icon={Toolbox}
              ariaLabel={texts.tools.title}
              variant="raised"
              onClick={() => void navigate(PATHS.tools)}
            />
          </div>
        </div>
        <div className={styles.words}>
          <MemberWords username={username} description={description} />
        </div>
        {children}
      </div>
    </header>
  )
}
