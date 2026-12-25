import { Users } from 'lucide-react'
import type { TasteProfile } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { FLAVORS, MAX_INTENSITY } from '@/shared/domain/taste'
import { useTexts } from '@/shared/i18n/useTexts'
import { FLAVOR_ICONS } from './flavorIcons'
import styles from './TasteBars.module.css'

export function TasteBars({ profile }: { readonly profile: TasteProfile }) {
  const { taste } = useTexts()
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{taste.title}</h2>
        <span role="img" aria-label={taste.notedBy(profile.members)} className={styles.members}>
          <Users className={styles.membersIcon} aria-hidden="true" />
          {profile.members}
        </span>
      </div>
      <Card>
        <ul className={styles.bars}>
          {FLAVORS.map((flavor) => {
            const average = profile[flavor]
            if (average === null) return null
            const Icon = FLAVOR_ICONS[flavor]
            return (
              <li key={flavor} className={styles.bar}>
                <Icon className={styles.icon} aria-hidden="true" />
                <span className={styles.name}>{taste.flavors[flavor]}</span>
                <ProgressBar
                  ratio={average / MAX_INTENSITY}
                  ariaLabel={taste.flavors[flavor]}
                  ariaValueText={taste.average(average)}
                />
                <span className={styles.average} aria-hidden="true">
                  {taste.averageNumber(average)}
                </span>
              </li>
            )
          })}
        </ul>
      </Card>
    </section>
  )
}
