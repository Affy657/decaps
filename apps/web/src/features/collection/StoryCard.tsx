import type { Story } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import { PanelSection } from './PanelSection'
import styles from './StoryCard.module.css'

type StoryCardProps = {
  readonly story: Story
  readonly title?: string
}

export function StoryCard({ story, title }: StoryCardProps) {
  const { story: texts } = useTexts()
  return (
    <PanelSection title={title ?? texts.title}>
      <Card>
        <p className={styles.story}>{texts.tell(story)}</p>
      </Card>
    </PanelSection>
  )
}
