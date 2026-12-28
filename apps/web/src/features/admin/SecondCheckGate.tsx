import type { ReactElement } from 'react'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { KeySetup } from './KeySetup'
import styles from './SecondCheck.module.css'
import { SecondCheckForm } from './SecondCheckForm'
import { useKeySetup } from './useKeySetup'
import { useSecondCheck } from './useSecondCheck'

export function SecondCheckGate({ children }: { readonly children: ReactElement }) {
  const { admin, common } = useTexts()
  const { secondCheck } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const check = useSecondCheck()
  const { isSettingUp, steps } = useKeySetup()
  if (check.data?.isOpen === true && !isSettingUp) return children
  const info = check.data?.isSetUp === true ? secondCheck.gateInfo : secondCheck.setUpInfo
  return (
    <Screen
      title={admin.secondCheck}
      info={{ ariaLabel: common.about(admin.secondCheck), text: info }}
      onBack={goBack}
    >
      <div className={styles.page}>
        <Loaded query={check} loading={<LoadingMembers />}>
          {({ isSetUp }) =>
            isSetUp && !isSettingUp ? (
              <SecondCheckForm submitLabel={secondCheck.open} />
            ) : (
              <KeySetup startLabel={secondCheck.start} {...steps} />
            )
          }
        </Loaded>
      </div>
    </Screen>
  )
}
