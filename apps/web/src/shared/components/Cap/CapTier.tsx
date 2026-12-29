import { clsx } from 'clsx'
import { useId } from 'react'
import type { Tier } from '../../api/client'
import {
  BARLEY_GRAIN,
  BARLEY_GRAIN_PLACES,
  CRIMPED_FACE,
  FACE_OUTLINE,
  HOP_LEAF,
  HOP_LEAF_PLACES,
  STUDS,
  TIER_STAR,
} from './capShapes'
import styles from './CapTier.module.css'

type Decoration = {
  readonly star?: true
  readonly studs?: true
  readonly leaf?: { readonly shape: string; readonly places: readonly string[] }
}

const DECORATIONS: Readonly<Record<Tier, Decoration>> = {
  copper: {},
  silver: {},
  gold: { star: true },
  ruby: { star: true, studs: true },
  emerald: { star: true, studs: true, leaf: { shape: HOP_LEAF, places: HOP_LEAF_PLACES } },
  brewer: { star: true, studs: true, leaf: { shape: BARLEY_GRAIN, places: BARLEY_GRAIN_PLACES } },
}

const SIDES = ['translate(60 60) scale(-1 1)', 'translate(60 60)']

type CapTierProps = {
  readonly tier: Tier
}

type CapSidesProps = CapTierProps & {
  readonly inShadow?: boolean
}

export function CapSides({ tier, inShadow = false }: CapSidesProps) {
  const { leaf } = DECORATIONS[tier]
  if (leaf === undefined) return null
  return (
    <g className={styles[tier]}>
      {SIDES.map((side) => (
        <g key={side} transform={side}>
          {leaf.places.map((place) => (
            <path
              key={place}
              className={clsx(styles.leaf, inShadow && styles.inShadow)}
              transform={place}
              d={leaf.shape}
            />
          ))}
        </g>
      ))}
    </g>
  )
}

export function CapRing({ tier }: CapTierProps) {
  const metal = useId()
  return (
    <g className={styles[tier]}>
      <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
        <stop className={styles.light} offset=".36" />
        <stop className={styles.metal} offset=".36" />
        <stop className={styles.metal} offset=".7" />
        <stop className={styles.dark} offset=".7" />
      </linearGradient>
      <path d={CRIMPED_FACE} fill={`url(#${metal})`} />
      {DECORATIONS[tier].studs && <circle className={styles.studs} {...STUDS} />}
      <circle className={styles.outline} {...FACE_OUTLINE} />
    </g>
  )
}

export function CapStar({ tier }: CapTierProps) {
  return DECORATIONS[tier].star ? (
    <path className={clsx(styles.star, styles[tier])} d={TIER_STAR} />
  ) : null
}
