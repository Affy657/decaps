import { useId } from 'react'
import { ActionSpecimens } from './ActionSpecimens'
import { BeerSpecimens } from './BeerSpecimens'
import styles from './DesignPage.module.css'
import { FeedbackSpecimens } from './FeedbackSpecimens'
import { InputSpecimens } from './InputSpecimens'
import { SceneSpecimens } from './SceneSpecimens'
import { useDesignTexts } from './useDesignTexts'

type ThemeGalleryProps = {
  readonly theme: 'light' | 'dark'
}

function ThemeGallery({ theme }: ThemeGalleryProps) {
  const texts = useDesignTexts()
  const titleId = useId()
  return (
    <section data-theme={theme} aria-labelledby={titleId} className={styles.theme}>
      <h1 id={titleId} className={styles.title}>
        {texts.design[theme]}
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
