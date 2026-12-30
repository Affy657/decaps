import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { SettingsRow } from '@/features/account/SettingsRow'
import { Screen } from '@/features/friends/Screen'
import { Card } from '@/shared/components/Card/Card'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { FACT_KEY, PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { AlcoholFactDetails } from './AlcoholFactDetails'
import { ALCOHOL_FACTS, FACTS_CHECKED_ON, UNWELL_FRIEND, type AlcoholFact } from './alcoholFacts'
import styles from './AlcoholFactsPage.module.css'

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

export function AlcoholFactsPage() {
  const { common, tools } = useTexts()
  const { alcoholFacts } = usePageTexts()
  const goBack = useGoBack(PATHS.profile)
  const [address] = useSearchParams()
  const [opened, setOpened] = useState<AlcoholFact | null>(
    address.get(FACT_KEY) === UNWELL_FRIEND.topic ? UNWELL_FRIEND : null,
  )
  return (
    <Screen title={tools.facts} onBack={goBack}>
      <div className={styles.tools}>
        <Card>
          <FactRow fact={UNWELL_FRIEND} onOpen={setOpened} />
        </Card>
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
