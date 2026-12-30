import { ChevronRight } from 'lucide-react'
import { FLAVOR_ICONS } from '@/features/beers/flavorIcons'
import type { TasteProfile } from '@/shared/api/client'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { FLAVORS, MAX_INTENSITY, type Flavor } from '@/shared/domain/taste'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { GuideButton } from './GuideButton'
import styles from './TasteBars.module.css'

function ExplainedFlavor({ flavor }: { readonly flavor: Flavor }) {
  const { taste } = useTexts()
  const { whereToFind, flavors } = usePageTexts().guide
  const { title, what, where } = flavors[flavor]
  return (
    <GuideButton className={styles.open} title={title} label={taste.flavors[flavor]}>
      <p>{what}</p>
      <h3>{whereToFind}</h3>
      <p>{where}</p>
    </GuideButton>
  )
}

type TasteBarsProps = {
  readonly profile: TasteProfile
  readonly isExplained: boolean
}

export function TasteBars({ profile, isExplained }: TasteBarsProps) {
  const { taste } = useTexts()
  return (
    <ul className={styles.bars} aria-label={taste.notedBy(profile.members)}>
      {FLAVORS.map((flavor) => {
        const average = profile[flavor]
        if (average === null) return null
        const Icon = FLAVOR_ICONS[flavor]
        return (
          <li key={flavor} className={styles.bar}>
            <Icon className={styles.icon} aria-hidden="true" />
            <span className={styles.name}>
              {isExplained ? <ExplainedFlavor flavor={flavor} /> : taste.flavors[flavor]}
            </span>
            <ProgressBar
              ratio={average / MAX_INTENSITY}
              ariaLabel={taste.flavors[flavor]}
              ariaValueText={taste.average(average)}
            />
            <span className={styles.average} aria-hidden="true">
              {taste.averageNumber(average)}
            </span>
            {isExplained && <ChevronRight className={styles.icon} aria-hidden="true" />}
          </li>
        )
      })}
    </ul>
  )
}
