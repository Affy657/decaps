import { Problem } from '@/features/account/Problem'
import type { useMyInvitation } from '@/features/account/useMyInvitation'
import { Button } from '@/shared/components/Button/Button'
import { Spinner } from '@/shared/components/Spinner/Spinner'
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
      <div className={styles.waiting}>
        <Spinner size="lg" ariaLabel={common.loading} />
      </div>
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
