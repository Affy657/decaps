import type { ReactNode } from 'react'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { AskForCodeContext } from './recentProof'
import { SecondCheckForm } from './SecondCheckForm'
import { useAskForCode } from './useAskForCode'

export function ProofSheet({ children }: { readonly children: ReactNode }) {
  const { common } = useTexts()
  const { secondCheck } = usePageTexts()
  const { isAsking, askForCode, settle } = useAskForCode()

  return (
    <AskForCodeContext value={askForCode}>
      {children}
      <Sheet
        open={isAsking}
        title={secondCheck.confirm}
        info={{ ariaLabel: common.about(secondCheck.confirm), text: secondCheck.confirmInfo }}
        closeLabel={common.close}
        onClose={() => settle(false)}
      >
        <SecondCheckForm submitLabel={secondCheck.goOn} onPassed={() => settle(true)} />
      </Sheet>
    </AskForCodeContext>
  )
}
