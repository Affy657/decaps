import { Coins, Gauge } from 'lucide-react'
import { useState } from 'react'
import { SettingsLink, SettingsRow } from '@/features/account/SettingsRow'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AlcoholFactDetails } from './AlcoholFactDetails'
import { ALCOHOL_FACTS, FACTS_CHECKED_ON, UNWELL_FRIEND, type AlcoholFact } from './alcoholFacts'
import styles from './ToolsPage.module.css'

type FactRowProps = { readonly fact: AlcoholFact; readonly onOpen: (fact: AlcoholFact) => void }

function FactRow({ fact, onOpen }: FactRowProps) {
  const { alcoholFacts } = usePageTexts()
  const { topic, icon, calls } = fact
  const { title, figures } = alcoholFacts.topics[topic]
  const [figure] = figures
  const [call] = calls
  const hint = figure ? alcoholFacts.keyFigure(figure) : call && alcoholFacts.call(call.phoneNumber)
  return (
    <SettingsRow icon={icon} label={title} {...(hint && { hint })} onClick={() => onOpen(fact)} />
  )
}

export function ToolsPage() {
  const { common, tools } = useTexts()
  const { alcoholFacts, calculators } = usePageTexts()
  const goBack = useGoBack(PATHS.settings)
  const [opened, setOpened] = useState<AlcoholFact | null>(null)
  return (
    <Screen title={tools.title} onBack={goBack}>
      <div className={styles.tools}>
        <Card>
          <FactRow fact={UNWELL_FRIEND} onOpen={setOpened} />
        </Card>
        <h2 className={styles.heading}>{calculators.title}</h2>
        <Card className={styles.links}>
          <SettingsLink icon={Gauge} label={tools.bloodAlcohol} to={PATHS.bloodAlcohol} />
          <SettingsLink icon={Coins} label={tools.unitPrice} to={PATHS.unitPrice} />
        </Card>
        <h2 className={styles.heading}>{alcoholFacts.title}</h2>
        <Card className={styles.links}>
          {ALCOHOL_FACTS.map((fact) => (
            <FactRow key={fact.topic} fact={fact} onOpen={setOpened} />
          ))}
        </Card>
        <p className={styles.checked}>{alcoholFacts.checkedOn(FACTS_CHECKED_ON)}</p>
      </div>
      <Sheet
        open={opened !== null}
        title={opened === null ? '' : alcoholFacts.topics[opened.topic].title}
        closeLabel={common.close}
        onClose={() => setOpened(null)}
      >
        {opened !== null && <AlcoholFactDetails {...opened} />}
      </Sheet>
    </Screen>
  )
}
