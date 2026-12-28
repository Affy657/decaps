import { ExternalLink, Phone } from 'lucide-react'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import styles from './AlcoholFactDetails.module.css'
import type { AlcoholFact } from './alcoholFacts'
import { Figures } from './Figures'

const callAddress = (phoneNumber: string) => `tel:${phoneNumber.replaceAll(/\s/g, '')}`

export function AlcoholFactDetails({ topic, calls, sources }: AlcoholFact) {
  const { alcoholFacts } = usePageTexts()
  const { figures, paragraphs } = alcoholFacts.topics[topic]
  return (
    <div className={styles.details}>
      {figures.length > 0 && <Figures figures={figures} />}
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
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <div className={styles.sources}>
        {sources.map(({ name, address }) => (
          <ButtonLink
            key={address}
            variant="ghost"
            to={address}
            ariaLabel={alcoholFacts.source(name)}
          >
            <ExternalLink className={styles.sourceIcon} aria-hidden="true" />
            {name}
          </ButtonLink>
        ))}
      </div>
    </div>
  )
}
