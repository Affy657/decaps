import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './FullPage.module.css'

export function NotFoundPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen title={texts.notFound.title} picture={<Cap>{texts.common.appName}</Cap>}>
        <ButtonLink to={PATHS.home}>{texts.notFound.action}</ButtonLink>
      </MessageScreen>
    </main>
  )
}
