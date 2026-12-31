import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import styles from './DeleteAccount.module.css'
import { useDeleteAccount, useProfile } from './useProfile'

export function DeleteAccount() {
  const { common, settings } = useTexts()
  const [asking, setAsking] = useState(false)
  const deletion = useDeleteAccount()
  const { data: profile, isFetching, refetch } = useProfile()

  const ask = () => {
    setAsking(true)
    void refetch()
  }

  const keepAccount = () => {
    if (deletion.isPending) return
    setAsking(false)
    deletion.reset()
  }

  return (
    <>
      <Button variant="ghostDanger" onClick={ask}>
        {settings.deleteAccount}
      </Button>
      <Sheet
        open={asking}
        title={settings.deleteAccountQuestion}
        closeLabel={common.close}
        onClose={keepAccount}
      >
        <div className={styles.choice}>
          <p>{profile && settings.deleteAccountText(profile.username)}</p>
          <Problem error={deletion.error} />
          <Button
            variant="danger"
            fullWidth
            loading={deletion.isPending || isFetching}
            onClick={() => deletion.mutate()}
          >
            {settings.deleteAccount}
          </Button>
          <Button variant="secondary" fullWidth disabled={deletion.isPending} onClick={keepAccount}>
            {settings.keepAccount}
          </Button>
        </div>
      </Sheet>
    </>
  )
}
