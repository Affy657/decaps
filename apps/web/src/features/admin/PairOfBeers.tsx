import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { EntryFrame, type PicturedBeer } from '@/features/beers/EntryFrame'
import { beerDetail } from './beerDetail'
import styles from './PairOfBeers.module.css'
import { StatusTag } from './StatusTag'

type TaggedBeer = {
  readonly beer: PicturedBeer
  readonly tone: ComponentProps<typeof StatusTag>['tone']
  readonly tag: string
}

type PairFramesProps = {
  readonly left: TaggedBeer
  readonly right: TaggedBeer
  readonly direction: LucideIcon
}

function TaggedFrame({ beer, tone, tag }: TaggedBeer) {
  return (
    <div className={styles.entry}>
      <EntryFrame beer={beer} />
      <div className={styles.tag}>
        <StatusTag tone={tone}>{tag}</StatusTag>
      </div>
    </div>
  )
}

export function PairFrames({ left, right, direction: Direction }: PairFramesProps) {
  return (
    <div className={styles.frames}>
      <TaggedFrame {...left} />
      <span className={styles.direction}>
        <Cap>
          <Direction className={styles.icon} aria-hidden="true" />
        </Cap>
      </span>
      <TaggedFrame {...right} />
    </div>
  )
}

type NamedBeer = {
  readonly name: string
  readonly alcoholByVolume: number | null
  readonly facts?: string
}

type PairNamesProps = {
  readonly left: NamedBeer
  readonly right: NamedBeer
}

function BeerName({ name, facts, alcoholByVolume }: NamedBeer) {
  const detail = beerDetail({ alcoholByVolume }, useTexts(), facts)
  return (
    <div className={styles.words}>
      <h2 className={styles.name}>{name}</h2>
      {detail !== '' && <p>{detail}</p>}
    </div>
  )
}

export function PairNames({ left, right }: PairNamesProps) {
  return (
    <div className={styles.pair}>
      <BeerName {...left} />
      <BeerName {...right} />
    </div>
  )
}
