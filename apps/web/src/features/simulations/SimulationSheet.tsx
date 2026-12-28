import { useIsMutating } from '@tanstack/react-query'
import { FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router'
import { SettingsRow } from '@/features/account/SettingsRow'
import { ChipGroup } from '@/features/collection/ChipGroup'
import type { Profile } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import type { Simulation } from '@/shared/simulation/simulation'
import { casesOf, placeOf, PLACES, type CaseNames, type Place } from './cases'
import styles from './SimulationSheet.module.css'

export type SimulationSheetProps = {
  readonly open: boolean
  readonly profile: Profile
  readonly texts: PageTexts['simulations']
  readonly onChoose: (simulation: Simulation) => void
  readonly onStop: (() => void) | undefined
  readonly onClose: () => void
}

type CaseListProps = Pick<SimulationSheetProps, 'profile' | 'onChoose'> & {
  readonly place: Place
  readonly names: Readonly<Record<string, string>>
}

function CaseList({ place, names, profile, onChoose }: CaseListProps) {
  const isSaving = useIsMutating() > 0
  return (
    <fieldset className={styles.cases} disabled={isSaving}>
      {casesOf(place).map(([name, simulate]) => (
        <SettingsRow
          key={name}
          icon={FlaskConical}
          label={names[name] ?? name}
          onClick={() => onChoose(simulate(profile))}
        />
      ))}
    </fieldset>
  )
}

export function SimulationSheet({ open, texts, onStop, onClose, ...choice }: SimulationSheetProps) {
  const { common, simulation } = useTexts()
  const { pathname } = useLocation()
  const [chosen, setChosen] = useState<Place | null>(null)
  const place = chosen ?? placeOf(pathname)
  const names: CaseNames = texts.cases

  return (
    <Sheet
      open={open}
      title={texts.title}
      closeLabel={common.close}
      onClose={onClose}
      footer={
        onStop && (
          <Button fullWidth onClick={onStop}>
            {simulation.stop}
          </Button>
        )
      }
    >
      <div className={styles.choice}>
        <ChipGroup
          title={texts.place}
          options={PLACES}
          nameOf={(option) => texts.places[option]}
          isSelected={(option) => option === place}
          onPress={setChosen}
        />
        <CaseList place={place} names={names[place]} {...choice} />
      </div>
    </Sheet>
  )
}
