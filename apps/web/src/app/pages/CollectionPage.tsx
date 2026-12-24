import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FullPage.module.css'

export function CollectionPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <MessageScreen
        title={texts.collection.title}
        description={texts.collection.description}
        picture={
          <CrimpedFrame>
            <Cap>{texts.common.appName}</Cap>
          </CrimpedFrame>
        }
      >
        <ButtonLink to="/">{texts.notFound.action}</ButtonLink>
      </MessageScreen>
    </main>
  )
}
