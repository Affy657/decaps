import { Coins, Gauge } from 'lucide-react'
import { SettingsLink } from '@/features/account/SettingsRow'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AlcoholFactCard } from './AlcoholFactCard'
import { ALCOHOL_FACTS, FACTS_CHECKED_ON } from './alcoholFacts'
import styles from './ToolsPage.module.css'

export function ToolsPage() {
  const { tools } = useTexts()
  const { alcoholFacts, calculators } = usePageTexts()
  const goBack = useGoBack(PATHS.profile)
  return (
    <Screen title={tools.title} onBack={goBack}>
      <div className={styles.section}>
        <h2 className={styles.heading}>{calculators.title}</h2>
        <Card className={styles.links}>
          <SettingsLink icon={Gauge} label={tools.bloodAlcohol} to={PATHS.bloodAlcohol} />
          <SettingsLink icon={Coins} label={tools.unitPrice} to={PATHS.unitPrice} />
        </Card>
      </div>
      <div className={styles.section}>
        <h2 className={styles.heading}>{alcoholFacts.title}</h2>
        {ALCOHOL_FACTS.map((fact) => (
          <AlcoholFactCard key={fact.topic} {...fact} />
        ))}
        <p className={styles.checked}>{alcoholFacts.checkedOn(FACTS_CHECKED_ON)}</p>
      </div>
    </Screen>
  )
}
