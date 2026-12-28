import { Beer, Sparkles, Tag, Wheat } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ExperienceGains, NewTraits } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './FirstTimes.module.css'

type GainProps = {
  readonly icon: ReactNode
  readonly experience: number
  readonly children: string
}

function Gain({ icon, experience, children }: GainProps) {
  const { newBeer } = useTexts()
  return (
    <li className={styles.gain}>
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.words}>{children}</span>
      <strong className={styles.earned}>{newBeer.earned(experience)}</strong>
    </li>
  )
}

type FirstTimesProps = {
  readonly isDiscovery: boolean
  readonly newTraits: NewTraits
  readonly experienceGains: ExperienceGains
}

export function FirstTimes({ isDiscovery, newTraits, experienceGains }: FirstTimesProps) {
  const { newBeer } = useTexts()
  const { color, style, brand } = newTraits
  return (
    <Card className={styles.card}>
      <ul className={styles.gains}>
        <Gain icon={<Beer />} experience={experienceGains.newBeer}>
          {newBeer.title}
        </Gain>
        {isDiscovery && (
          <Gain icon={<Sparkles />} experience={experienceGains.discoveredBeer}>
            {newBeer.discovery}
          </Gain>
        )}
        {color !== null && (
          <Gain
            icon={<i className={styles.dot} style={{ '--dot-color': `var(--beer-${color})` }} />}
            experience={experienceGains.newColor}
          >
            {newBeer.firstColors[color]}
          </Gain>
        )}
        {style !== null && (
          <Gain icon={<Wheat />} experience={experienceGains.newStyle}>
            {newBeer.firstStyles[style]}
          </Gain>
        )}
        {brand !== null && (
          <Gain icon={<Tag />} experience={experienceGains.newBrand}>
            {newBeer.newBrand}
          </Gain>
        )}
      </ul>
    </Card>
  )
}
