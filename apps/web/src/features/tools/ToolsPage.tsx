import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AlcoholFactCard } from './AlcoholFactCard'
import { ALCOHOL_FACTS, FACTS_CHECKED_ON } from './alcoholFacts'
import styles from './ToolsPage.module.css'

export function ToolsPage() {
  const { tools } = useTexts()
  const goBack = useGoBack(PATHS.profile)
  return (
    <Screen title={tools.title} onBack={goBack}>
      <div className={styles.facts}>
        <h2 className={styles.heading}>{tools.factsTitle}</h2>
        {ALCOHOL_FACTS.map((fact) => (
          <AlcoholFactCard key={fact.topic} {...fact} />
        ))}
        <p className={styles.checked}>{tools.checkedOn(FACTS_CHECKED_ON)}</p>
      </div>
    </Screen>
  )
}
