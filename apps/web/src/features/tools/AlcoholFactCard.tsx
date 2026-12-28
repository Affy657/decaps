import { useId } from 'react'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import styles from './AlcoholFactCard.module.css'
import { AlcoholFactDetails } from './AlcoholFactDetails'
import type { AlcoholFact } from './alcoholFacts'

export function AlcoholFactCard(fact: AlcoholFact) {
  const { topic, icon: Icon } = fact
  const { alcoholFacts } = usePageTexts()
  const heading = useId()
  return (
    <section aria-labelledby={heading}>
      <Card className={styles.card}>
        <h2 id={heading} className={styles.title}>
          <Icon className={styles.icon} aria-hidden="true" />
          {alcoholFacts.topics[topic].title}
        </h2>
        <AlcoholFactDetails {...fact} />
      </Card>
    </section>
  )
}
