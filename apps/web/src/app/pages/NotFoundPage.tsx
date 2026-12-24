import { useProfile } from '@/features/account/useProfile'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './FullPage.module.css'

export function NotFoundPage() {
  const { notFound } = useTexts()
  const { data: profile } = useProfile()
  return (
    <main className={styles.page}>
      <MessageScreen title={notFound.title} description={notFound.text} picture={<MissingFrame />}>
        {profile ? (
          <ButtonLink to={PATHS.collection}>{notFound.toCollection}</ButtonLink>
        ) : (
          <ButtonLink to={PATHS.home}>{notFound.action}</ButtonLink>
        )}
      </MessageScreen>
    </main>
  )
}
