import { KeyRound } from 'lucide-react'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { KeySetup } from './KeySetup'
import styles from './SecondCheck.module.css'
import { StatusTag } from './StatusTag'
import { useKeySetup } from './useKeySetup'
import { useSecondCheck } from './useSecondCheck'

const FEW_CODES = 3

function CodesLeft({ count }: { readonly count: number }) {
  const { secondCheck } = usePageTexts()
  return (
    <Card>
      <div className={styles.left}>
        <KeyRound className={styles.icon} aria-hidden="true" />
        <h2 className={styles.count}>{secondCheck.codesLeft(count)}</h2>
        {count <= FEW_CODES && <StatusTag tone="bad">{secondCheck.almostNone}</StatusTag>}
      </div>
    </Card>
  )
}

export function SecondCheckPage() {
  const { admin, common } = useTexts()
  const { secondCheck } = usePageTexts()
  const goBack = useGoBack(PATHS.reviews)
  const check = useSecondCheck()
  const { isSettingUp, round, steps } = useKeySetup()
  return (
    <Screen
      title={admin.secondCheck}
      info={{ ariaLabel: common.about(admin.secondCheck), text: secondCheck.redoInfo }}
      onBack={goBack}
    >
      <div className={styles.page}>
        <Loaded query={check} loading={<LoadingMembers />}>
          {({ recoveryCodesLeft }) => (
            <>
              {!isSettingUp && <CodesLeft count={recoveryCodesLeft} />}
              <KeySetup key={round} startLabel={secondCheck.redo} {...steps} />
            </>
          )}
        </Loaded>
      </div>
    </Screen>
  )
}
