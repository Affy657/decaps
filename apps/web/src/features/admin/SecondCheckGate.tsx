import type { ReactElement } from 'react'
import { Loaded } from '@/features/friends/Loaded'
import { Screen } from '@/features/friends/Screen'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { GhostQueues } from './GhostQueues'
import { KeySetup } from './KeySetup'
import styles from './SecondCheck.module.css'
import { SecondCheckForm } from './SecondCheckForm'
import { useKeySetup } from './useKeySetup'
import { useSecondCheck } from './useSecondCheck'

export function SecondCheckGate({ children }: { readonly children: ReactElement }) {
  const { admin } = useTexts()
  const { secondCheck } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const check = useSecondCheck()
  const { isSettingUp, steps } = useKeySetup()
  if (check.data?.isOpen === true && !isSettingUp) return children
  const isKnown = check.data !== undefined
  const info = check.data?.isSetUp === true ? secondCheck.gateInfo : secondCheck.setUpInfo
  return (
    <Screen
      title={isKnown ? admin.secondCheck : admin.title}
      {...(isKnown && { info: { title: admin.secondCheck, text: info } })}
      onBack={goBack}
    >
      <Loaded query={check} loading={<GhostQueues />}>
        {({ isSetUp }) => (
          <div className={styles.page}>
            {isSetUp && !isSettingUp ? (
              <SecondCheckForm submitLabel={secondCheck.open} />
            ) : (
              <KeySetup startLabel={secondCheck.start} {...steps} />
            )}
          </div>
        )}
      </Loaded>
    </Screen>
  )
}
