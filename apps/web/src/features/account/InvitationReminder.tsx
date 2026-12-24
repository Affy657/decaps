import { useTexts } from '@/shared/i18n/useTexts'
import { readInvitation } from './invitation'
import styles from './InvitationReminder.module.css'

export function InvitationReminder() {
  const { signIn } = useTexts()
  if (readInvitation() !== null) return null
  return <p className={styles.reminder}>{signIn.noAccount}</p>
}
