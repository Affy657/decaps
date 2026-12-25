import type { Story } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './StoryCard.module.css'

export function StoryCard({ story }: { readonly story: Story }) {
  const { story: texts } = useTexts()
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{texts.title}</h2>
      <Card>
        <p>{texts.tell(story)}</p>
      </Card>
    </section>
  )
}
