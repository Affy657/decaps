import type { Blocker } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './UnsavedChanges.module.css'

export function UnsavedChanges({ blocker }: { readonly blocker: Blocker }) {
  const { common, unsavedChanges } = useTexts()
  const stay = () => blocker.reset?.()
  return (
    <Sheet
      open={blocker.state === 'blocked'}
      title={unsavedChanges.title}
      closeLabel={common.close}
      onClose={stay}
    >
      <div className={styles.choices}>
        <p>{unsavedChanges.text}</p>
        <Button fullWidth onClick={stay}>
          {unsavedChanges.stay}
        </Button>
        <Button variant="ghostDanger" fullWidth onClick={() => blocker.proceed?.()}>
          {unsavedChanges.leave}
        </Button>
      </div>
    </Sheet>
  )
}
