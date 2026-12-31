import { useEffect } from 'react'
import { problemText } from '@/shared/api/problem'
import { vibrate } from '@/shared/feedback/vibrations'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { NotificationsBlocked } from '@/features/account/deviceNotifications'
import { PasskeyFailure } from '@/features/account/passkeyFailure'
import styles from './Problem.module.css'
import { UnreadablePhoto } from '@/features/account/squarePhoto'

function textOf(error: Error, texts: Texts): string | undefined {
  if (error instanceof UnreadablePhoto) return texts.errors.invalidPhoto
  if (error instanceof NotificationsBlocked) return texts.notifications.blocked
  if (error instanceof PasskeyFailure) return texts.passkeys.problems[error.problem]
  return problemText(error, texts)
}

export function Problem({ error }: { readonly error: Error | null }) {
  const texts = useTexts()
  useEffect(() => {
    if (error !== null) vibrate('refused')
  }, [error])
  if (error === null) return null
  return (
    <p role="alert" className={styles.problem}>
      {textOf(error, texts)}
    </p>
  )
}
