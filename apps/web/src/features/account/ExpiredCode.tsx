import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './form.module.css'
import { Problem } from './Problem'

type ExpiredCodeProps = {
  readonly sending: { readonly isPending: boolean; readonly error: Error | null }
  readonly onResend: () => void
  readonly onLeave: () => void
}

export function ExpiredCode({ sending, onResend, onLeave }: ExpiredCodeProps) {
  const texts = useTexts()
  return (
    <div className={styles.form}>
      <Problem error={sending.error} />
      <Button fullWidth loading={sending.isPending} onClick={onResend}>
        {texts.signIn.newCode}
      </Button>
      <Button variant="ghost" onClick={onLeave}>
        {texts.signIn.backHome}
      </Button>
    </div>
  )
}
