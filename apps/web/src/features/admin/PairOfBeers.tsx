import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import type { BeerColor } from '@/shared/domain/beer'
import { EntryFrame } from './EntryFrame'
import styles from './PairOfBeers.module.css'
import { StatusTag } from './StatusTag'

type TaggedBeer = {
  readonly color: BeerColor | null
  readonly tone: ComponentProps<typeof StatusTag>['tone']
  readonly tag: string
}

type PairFramesProps = {
  readonly left: TaggedBeer
  readonly right: TaggedBeer
  readonly direction: LucideIcon
}

function TaggedFrame({ color, tone, tag }: TaggedBeer) {
  return (
    <div className={styles.entry}>
      <EntryFrame color={color} />
      <StatusTag tone={tone}>{tag}</StatusTag>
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
  readonly detail?: string
}

type PairNamesProps = {
  readonly left: NamedBeer
  readonly right: NamedBeer
}

function BeerName({ name, detail }: NamedBeer) {
  return (
    <div className={styles.words}>
      <h2 className={styles.name}>{name}</h2>
      {detail !== undefined && <p>{detail}</p>}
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
