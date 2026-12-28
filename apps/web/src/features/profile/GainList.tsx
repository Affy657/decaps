import {
  Beer,
  Camera,
  Milk,
  PencilLine,
  ScanBarcode,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import type { ExperienceGains } from '@/shared/api/client'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './GainList.module.css'

const GAINS = [
  ['newBeer', Beer],
  ['discoveredBeer', Sparkles],
  ['newFormat', Milk],
  ['newCode', ScanBarcode],
  ['beerPhoto', Camera],
  ['correction', PencilLine],
] as const satisfies readonly (readonly [keyof ExperienceGains, LucideIcon])[]

type GainListProps = {
  readonly gains: ExperienceGains
}

export function GainList({ gains }: GainListProps) {
  const { common, myLevel, newBeer } = useTexts()
  return (
    <section>
      <InfoBubble ariaLabel={common.about(myLevel.gains)} text={myLevel.rules}>
        <h3 className={styles.title}>{myLevel.gains}</h3>
      </InfoBubble>
      <ul aria-label={myLevel.gains} className={styles.gains}>
        {GAINS.map(([gain, Icon]) => (
          <li key={gain} className={styles.gain}>
            <Icon className={styles.icon} aria-hidden="true" />
            <span className={styles.words}>{myLevel[gain]}</span>
            <strong className={styles.earned}>{newBeer.earned(gains[gain])}</strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
