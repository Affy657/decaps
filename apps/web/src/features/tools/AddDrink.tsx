import { useRef, useState, type SyntheticEvent } from 'react'
import { useCollection } from '@/features/collection/useCollection'
import { Button } from '@/shared/components/Button/Button'
import { Field } from '@/shared/components/Field/Field'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { DrunkBeer } from '@/shared/drinkLog'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './AddDrink.module.css'
import { drunkAtIn, timeOf } from './bloodAlcohol'
import { drinkIn, EMPTY_DRAFT, nameIn, type DrinkDraft } from './drink'
import { DrinkFields } from './DrinkFields'

type AddDrinkProps = { readonly onAdd: (drink: DrunkBeer) => void }

const emptyDraft = () => ({ drink: EMPTY_DRAFT, time: timeOf(Date.now()), isChecked: false })

export function AddDrink({ onAdd }: AddDrinkProps) {
  const { common } = useTexts()
  const { bloodAlcohol } = usePageTexts()
  const beers = useCollection().collection?.beers ?? []
  const form = useRef<HTMLFormElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState(emptyDraft)
  const { drink: typed, time, isChecked } = draft

  const open = () => {
    setDraft(emptyDraft())
    setIsOpen(true)
  }
  const change = (changes: { readonly drink?: DrinkDraft; readonly time?: string }) =>
    setDraft((last) => ({ ...last, ...changes, isChecked: false }))
  const save = (event: SyntheticEvent) => {
    event.preventDefault()
    const drink = drinkIn(typed)
    const drunkAt = drunkAtIn(time, Date.now())
    if (drink === null || drunkAt === null) {
      setDraft((last) => ({ ...last, isChecked: true }))
      return
    }
    onAdd({ ...drink, name: nameIn(typed, beers), drunkAt })
    setIsOpen(false)
  }

  return (
    <>
      <Button variant="ghost" fullWidth onClick={open}>
        {bloodAlcohol.add}
      </Button>
      <Sheet
        open={isOpen}
        title={bloodAlcohol.add}
        closeLabel={common.close}
        onClose={() => setIsOpen(false)}
        footer={
          <Button fullWidth onClick={() => form.current?.requestSubmit()}>
            {bloodAlcohol.save}
          </Button>
        }
      >
        <form ref={form} className={styles.form} noValidate onSubmit={save}>
          <DrinkFields draft={typed} isNeeded={isChecked} onChange={(drink) => change({ drink })} />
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
        </form>
      </Sheet>
    </>
  )
}
