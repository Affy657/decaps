import { Problem } from '@/features/account/Problem'
import type { useMyInvitation } from '@/features/account/useMyInvitation'
import { Button } from '@/shared/components/Button/Button'
import { GhostButton } from '@/shared/components/Ghosts/GhostButton'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './MissingInvitation.module.css'

type MissingInvitationProps = {
  readonly invitation: ReturnType<typeof useMyInvitation>
}

export function MissingInvitation({ invitation }: MissingInvitationProps) {
  const { common } = useTexts()
  const { error, isFetching, refetch } = invitation
  if (error === null) {
    return (
      <Ghosts>
        <div className={styles.waiting}>
          <div className={styles.code}>
            <GhostButton />
          </div>
          <GhostButton />
          <GhostLine />
        </div>
      </Ghosts>
    )
  }
  return (
    <>
      <Problem error={error} />
      <Button variant="secondary" fullWidth loading={isFetching} onClick={() => void refetch()}>
        {common.retry}
      </Button>
    </>
  )
}
