import { useRef, useState, type SyntheticEvent } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Chip } from '@/shared/components/Chip/Chip'
import { Field } from '@/shared/components/Field/Field'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { DrunkBeer } from '@/shared/drinkLog'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { readRecentBeers, rememberBeer } from '@/shared/recentBeers'
import styles from './AddDrink.module.css'
import { BeerPicker } from './BeerPicker'
import { drunkAtIn, HOUR_MS, timeOf } from './bloodAlcohol'
import { drinkIn, EMPTY_DRAFT, type DrinkDraft } from './drink'
import { DrinkFields } from './DrinkFields'
import { recentIn } from './recentChoices'
import { choiceNamed, type BeerChoices } from './useBeerChoices'

const HOURS_AGO = [0, 1, 2]

type AddDrinkProps = {
  readonly choices: BeerChoices
  readonly onAdd: (drink: DrunkBeer) => void
}

type Step = 'closed' | 'beer' | 'details'

const draftAt = (openedAt: number) => ({
  drink: EMPTY_DRAFT,
  openedAt,
  time: timeOf(openedAt),
  isChecked: false,
  isPicked: false,
})

export function AddDrink({ choices, onAdd }: AddDrinkProps) {
  const { common } = useTexts()
  const { bloodAlcohol, calculators } = usePageTexts()
  const form = useRef<HTMLFormElement>(null)
  const [step, setStep] = useState<Step>('closed')
  const [draft, setDraft] = useState(() => draftAt(Date.now()))
  const { drink: typed, time, openedAt, isChecked, isPicked } = draft

  const open = () => {
    setDraft(draftAt(Date.now()))
    const hasChoice = choices.size > 0 || recentIn(readRecentBeers(), choices).length > 0
    setStep(hasChoice ? 'beer' : 'details')
  }
  const change = (changes: { readonly drink?: DrinkDraft; readonly time?: string }) =>
    setDraft((last) => ({ ...last, ...changes, isChecked: false }))
  const pick = (drink: DrinkDraft) => {
    setDraft((last) => ({ ...last, drink, isChecked: false, isPicked: true }))
    setStep('details')
  }
  const save = (event: SyntheticEvent) => {
    event.preventDefault()
    const drink = drinkIn(typed)
    const drunkAt = drunkAtIn(time, Date.now())
    if (drink === null || drunkAt === null) {
      setDraft((last) => ({ ...last, isChecked: true }))
      return
    }
    const choice = choiceNamed(choices, typed.choice)
    if (choice === undefined) rememberBeer(drink)
    onAdd({ ...drink, name: choice?.beer.name ?? null, choice: choice?.key ?? null, drunkAt })
    setStep('closed')
  }

  const isPicking = step === 'beer'
  return (
    <>
      <Button fullWidth onClick={open}>
        {bloodAlcohol.add}
      </Button>
      <Sheet
        open={step !== 'closed'}
        title={isPicking ? calculators.whichBeer : bloodAlcohol.add}
        closeLabel={common.close}
        onClose={() => setStep('closed')}
        footer={
          isPicking ? undefined : (
            <Button fullWidth onClick={() => form.current?.requestSubmit()}>
              {bloodAlcohol.save}
            </Button>
          )
        }
      >
        {isPicking ? (
          <BeerPicker choices={choices} onPick={pick} />
        ) : (
          <form ref={form} className={styles.form} noValidate onSubmit={save}>
            <DrinkFields
              draft={typed}
              choices={choices}
              isNeeded={isChecked}
              isBeerFocused={isPicked}
              onChange={(drink) => change({ drink })}
              onOpenPicker={() => setStep('beer')}
            />
            <Field
              label={bloodAlcohol.time}
              error={isChecked && time === '' ? bloodAlcohol.timeProblem : undefined}
            >
              {(control) => (
                <input
                  {...control}
                  type="time"
                  value={time}
                  onChange={(event) => change({ time: event.target.value })}
                />
              )}
            </Field>
            <div className={styles.times}>
              {HOURS_AGO.map((hours) => {
                const moment = timeOf(openedAt - hours * HOUR_MS)
                return (
                  <Chip
                    key={hours}
                    selected={time === moment}
                    onClick={() => change({ time: moment })}
                  >
                    {bloodAlcohol.hoursAgo(hours)}
                  </Chip>
                )
              })}
            </div>
          </form>
        )}
      </Sheet>
    </>
  )
}
