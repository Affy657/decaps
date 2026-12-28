import { useId } from 'react'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { ActionSpecimens } from './ActionSpecimens'
import { BeerSpecimens } from './BeerSpecimens'
import styles from './DesignPage.module.css'
import { FeedbackSpecimens } from './FeedbackSpecimens'
import { InputSpecimens } from './InputSpecimens'
import { SceneSpecimens } from './SceneSpecimens'

type ThemeGalleryProps = {
  readonly theme: 'light' | 'dark'
}

function ThemeGallery({ theme }: ThemeGalleryProps) {
  const { design } = usePageTexts()
  const titleId = useId()
  return (
    <section data-theme={theme} aria-labelledby={titleId} className={styles.theme}>
      <h1 id={titleId} className={styles.title}>
        {design[theme]}
      </h1>
      <SceneSpecimens />
      <BeerSpecimens />
      <ActionSpecimens />
      <InputSpecimens />
      <FeedbackSpecimens />
    </section>
  )
}

export function DesignPage() {
  return (
    <main className={styles.page}>
      <ThemeGallery theme="light" />
      <ThemeGallery theme="dark" />
    </main>
  )
}
