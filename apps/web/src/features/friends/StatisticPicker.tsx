import { clsx } from 'clsx'
import {
  Beer,
  Check,
  ChevronDown,
  Factory,
  Flag,
  Hop,
  Milk,
  Package,
  Sparkles,
  Star,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { IconDisc } from '@/shared/components/IconDisc/IconDisc'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { STATISTICS, type Statistic } from '@/shared/domain/statistic'
import { vibrate } from '@/shared/feedback/vibrations'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import listStyles from './Ranking.module.css'
import { RankNumber } from './RankNumber'
import styles from './StatisticPicker.module.css'

const ICONS: Readonly<Record<Statistic, LucideIcon>> = {
  beers: Beer,
  formats: Milk,
  level: Star,
  series: Package,
  breweries: Factory,
  countries: Flag,
  styles: Hop,
  discoveries: Sparkles,
}

type StatisticPickerProps = {
  readonly statistic: Statistic
  readonly rankIn: (statistic: Statistic) => number | null
  readonly onChoose: (statistic: Statistic) => void
  readonly onOpen?: () => void
}

type ChoiceProps = {
  readonly statistic: Statistic
  readonly isChosen: boolean
  readonly rank: number | null
  readonly onChoose: () => void
}

function Choice({ statistic, isChosen, rank, onChoose }: ChoiceProps) {
  const { leaderboard } = usePageTexts()
  return (
    <button
      type="button"
      className={styles.choice}
      aria-current={isChosen || undefined}
      onClick={onChoose}
    >
      <IconDisc icon={ICONS[statistic]} />
      <span className={styles.name}>{leaderboard.statistics[statistic]}</span>
      {isChosen && <Check className={styles.check} aria-hidden="true" />}{' '}
      {rank !== null && <RankNumber rank={rank} />}
    </button>
  )
}

export function StatisticPicker({ statistic, rankIn, onChoose, onOpen }: StatisticPickerProps) {
  const { common } = useTexts()
  const { leaderboard } = usePageTexts()
  const [isOpen, setIsOpen] = useState(false)
  const Icon = ICONS[statistic]
  const name = leaderboard.statistics[statistic]
  const open = () => {
    onOpen?.()
    setIsOpen(true)
  }
  const choose = (next: Statistic) => {
    vibrate('tap')
    setIsOpen(false)
    if (next !== statistic) onChoose(next)
  }
  return (
    <>
      <span className={styles.pill}>
        <Button aria-label={leaderboard.sortedBy(name)} aria-haspopup="dialog" onClick={open}>
          <Icon className={styles.icon} aria-hidden="true" />
          {name}
          <ChevronDown className={styles.icon} aria-hidden="true" />
        </Button>
      </span>
      <Sheet
        open={isOpen}
        title={leaderboard.sortBy}
        closeLabel={common.close}
        onClose={() => setIsOpen(false)}
      >
        <Card className={listStyles.card}>
          <ul className={listStyles.places} aria-label={leaderboard.sortBy}>
            {STATISTICS.map((choice) => (
              <li
                key={choice}
                className={clsx(listStyles.place, choice === statistic && listStyles.mine)}
              >
                <Choice
                  statistic={choice}
                  isChosen={choice === statistic}
                  rank={rankIn(choice)}
                  onChoose={() => choose(choice)}
                />
              </li>
            ))}
          </ul>
        </Card>
      </Sheet>
    </>
  )
}
