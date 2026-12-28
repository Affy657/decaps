import type { Story } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PanelSection } from './PanelSection'
import styles from './StoryCard.module.css'

export function StoryCard({ story }: { readonly story: Story }) {
  const { story: texts } = useTexts()
  return (
    <PanelSection title={texts.title}>
      <Card>
        <p className={styles.story}>{texts.tell(story)}</p>
      </Card>
    </PanelSection>
  )
}
