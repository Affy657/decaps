import { useIsMutating } from '@tanstack/react-query'
import { FlaskConical } from 'lucide-react'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { SettingsRow } from '@/features/account/SettingsRow'
import { ChipGroup } from '@/features/collection/ChipGroup'
import type { Profile } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import type { Simulation } from '@/shared/simulation/simulation'
import { BottomBarTrial } from './BottomBarTrial'
import type { CaseNames, Place } from './cases'
import { choicesOn, EVERY_CHOICE, type Choice } from './choices'
import { NotificationTrials } from './NotificationTrials'
import styles from './SimulationSheet.module.css'

export type SimulationSheetProps = {
  readonly open: boolean
  readonly profile: Profile
  readonly texts: PageTexts['simulations']
  readonly kinds: PageTexts['notifications']['kinds']
  readonly onChoose: (simulation: Simulation) => void
  readonly onStop: (() => void) | undefined
  readonly onClose: () => void
}

type CaseChoiceProps = Pick<
  SimulationSheetProps,
  'profile' | 'texts' | 'kinds' | 'onChoose' | 'onClose'
> & {
  readonly isSimulating: boolean
}

type Subject = Place | typeof NOTIFICATIONS

const NOTIFICATIONS = 'notifications'

type CaseListProps = Pick<CaseChoiceProps, 'profile' | 'onChoose'> & {
  readonly cases: Choice['cases']
  readonly names: Readonly<Record<string, string>>
}

function CaseList({ cases, names, profile, onChoose }: CaseListProps) {
  const isSaving = useIsMutating() > 0
  return (
    <fieldset className={styles.cases} disabled={isSaving}>
      {cases.map(([name, simulate]) => (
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

function CaseChoice({ texts, kinds, profile, isSimulating, onChoose, onClose }: CaseChoiceProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [showsEveryPage, setShowsEveryPage] = useState(false)
  const [chosen, setChosen] = useState<Subject | null>(null)
  const names: CaseNames = texts.cases
  const ofThisPage = choicesOn(pathname, profile)
  const choices = showsEveryPage ? EVERY_CHOICE : ofThisPage
  const selected = chosen ?? ofThisPage[0]?.place
  const sendsNotifications =
    !isSimulating && (showsEveryPage || pathname === PATHS.notificationSettings)
  const subjects: readonly Subject[] = [
    ...choices.map(({ place }) => place),
    ...(sendsNotifications ? ([NOTIFICATIONS] as const) : []),
  ]

  const changePages = () => {
    setShowsEveryPage(!showsEveryPage)
    setChosen(null)
  }

  const prove = () => {
    onClose()
    void navigate(PATHS.reviews)
  }

  return (
    <div className={styles.choice}>
      {subjects.length > 1 && (
        <ChipGroup
          title={texts.place}
          options={subjects}
          nameOf={(option) =>
            option === NOTIFICATIONS ? texts.notifications.title : texts.places[option]
          }
          isSelected={(option) => option === selected}
          onPress={setChosen}
        />
      )}
      {choices
        .filter(({ place }) => place === selected)
        .map(({ place, cases }) => (
          <CaseList
            key={place}
            cases={cases}
            names={names[place]}
            profile={profile}
            onChoose={onChoose}
          />
        ))}
      {selected === NOTIFICATIONS && (
        <NotificationTrials texts={texts.notifications} names={kinds} onProve={prove} />
      )}
      <Button variant="ghost" fullWidth onClick={changePages}>
        {showsEveryPage ? texts.thisPage : texts.everyPage}
      </Button>
    </div>
  )
}

export function SimulationSheet({ open, onStop, onClose, ...choice }: SimulationSheetProps) {
  const { common, simulation } = useTexts()
  const { pathname } = useLocation()

  return (
    <Sheet
      open={open}
      title={choice.texts.title}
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
      {onStop === undefined && <BottomBarTrial label={choice.texts.brownBar} />}
      <CaseChoice
        key={pathname}
        isSimulating={onStop !== undefined}
        onClose={onClose}
        {...choice}
      />
    </Sheet>
  )
}
