import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './DeleteAccount.module.css'
import { Problem } from './Problem'
import { useDeleteAccount } from './useProfile'

export function DeleteAccount() {
  const { common, settings } = useTexts()
  const [asking, setAsking] = useState(false)
  const deletion = useDeleteAccount()

  const keepAccount = () => {
    setAsking(false)
    deletion.reset()
  }

  return (
    <>
      <Button variant="ghostDanger" onClick={() => setAsking(true)}>
        {settings.deleteAccount}
      </Button>
      <Sheet
        open={asking}
        title={settings.deleteAccountQuestion}
        closeLabel={common.close}
        onClose={keepAccount}
      >
        <div className={styles.choice}>
          <p>{settings.deleteAccountText}</p>
          <Problem error={deletion.error} />
          <Button
            variant="danger"
            fullWidth
            loading={deletion.isPending}
            onClick={() => deletion.mutate()}
          >
            {settings.deleteAccount}
          </Button>
          <Button variant="secondary" fullWidth onClick={keepAccount}>
            {settings.keepAccount}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
