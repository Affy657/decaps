import { clsx } from 'clsx'
import { useParams } from 'react-router'
import { GhostFigures } from '@/features/profile/GhostFigures'
import { GhostShelf } from '@/features/profile/GhostShelf'
import { MemberWords } from '@/features/profile/MemberWords'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import surfaceStyles from '@/styles/surface.module.css'
import agreementStyles from './Agreement.module.css'
import styles from './GhostMember.module.css'
import detailStyles from './MemberDetails.module.css'

export function GhostMemberWords() {
  const { username = '' } = useParams()
  return (
    <>
      <MemberWords username={username} description="" />
      <span className={styles.action} aria-hidden="true">
        <GhostButton shape="chip" />
      </span>
    </>
  )
}

export function GhostMember() {
  const { profile } = useTexts()
  return (
    <Ghosts>
      <GhostFigures />
      <div className={clsx(surfaceStyles.raised, agreementStyles.agreement)} data-surface="light">
        <span className={styles.agreement}>
          <GhostLine length="full" />
        </span>
      </div>
      <div className={detailStyles.favorites}>
        <GhostShelf title={profile.theirFavorites} />
      </div>
    </Ghosts>
  )
}
