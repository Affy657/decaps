import { clsx } from 'clsx'
import { useTexts } from '@/shared/i18n/useTexts'
import type { BeerFormat } from '@/shared/domain/format'
import styles from './Crate.module.css'
import { CrateBody } from './CrateBody'
import { CratedBeer } from './CratedBeer'

export type StillBeer = {
  readonly name: string
  readonly format: BeerFormat
  readonly isFound: boolean
}

type StillCrateProps = {
  readonly title: string
  readonly beers: readonly StillBeer[]
}

const standing = ({ name, format, isFound }: StillBeer) =>
  isFound ? { name, catalogPhoto: null, formats: [{ format }] as const } : undefined

export function StillCrate({ title, beers }: StillCrateProps) {
  const { series: texts } = useTexts()
  const found = beers.filter(({ isFound }) => isFound).length
  const isComplete = found === beers.length
  return (
    <span className={clsx(styles.crate, isComplete && styles.complete)}>
      <CrateBody title={title} count={isComplete ? null : texts.outOf(found, beers.length)}>
        {beers.map((beer) => (
          <CratedBeer key={beer.name} beer={beer} owned={standing(beer)} />
        ))}
      </CrateBody>
    </span>
  )
}
