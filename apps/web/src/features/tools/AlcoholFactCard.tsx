import { ExternalLink, Phone } from 'lucide-react'
import { useId } from 'react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import styles from './AlcoholFactCard.module.css'
import type { AlcoholFact } from './alcoholFacts'

const callAddress = (phoneNumber: string) => `tel:${phoneNumber.replaceAll(/\s/g, '')}`

export function AlcoholFactCard({ topic, icon: Icon, calls, sources }: AlcoholFact) {
  const { alcoholFacts } = usePageTexts()
  const { title, figures, paragraphs } = alcoholFacts.topics[topic]
  const heading = useId()
  return (
    <section aria-labelledby={heading}>
      <Card className={styles.card}>
        <h3 id={heading} className={styles.title}>
          <Icon className={styles.icon} aria-hidden="true" />
          {title}
        </h3>
        {figures.length > 0 && (
          <dl className={styles.figures}>
            {figures.map(({ name, value }) => (
              <div key={name} className={styles.figure}>
                <dt>{name}</dt>
                <dd className={styles.value}>{value}</dd>
              </div>
            ))}
          </dl>
        )}
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {calls.map(({ phoneNumber, isUrgent }) => (
          <ButtonLink
            key={phoneNumber}
            variant={isUrgent ? 'primary' : 'ghost'}
            to={callAddress(phoneNumber)}
          >
            <Phone className={styles.icon} aria-hidden="true" />
            {alcoholFacts.call(phoneNumber)}
          </ButtonLink>
        ))}
        <div className={styles.sources}>
          {sources.map(({ name, address }) => (
            <ButtonLink key={address} variant="ghost" to={address} ariaLabel={alcoholFacts.source(name)}>
              <ExternalLink className={styles.sourceIcon} aria-hidden="true" />
              {name}
            </ButtonLink>
          ))}
        </div>
      </Card>
    </section>
  )
}
