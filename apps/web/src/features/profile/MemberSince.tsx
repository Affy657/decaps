import { useTexts } from '@/shared/i18n/useTexts'
import styles from './MemberSince.module.css'

export function MemberSince({ date }: { readonly date: string }) {
  const { profile } = useTexts()
  return <p className={styles.since}>{profile.memberSince(new Date(date))}</p>
}
