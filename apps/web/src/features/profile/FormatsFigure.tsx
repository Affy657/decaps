import { useState } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import type { NumberName } from '@/shared/shownNumbers'
import { countFormats } from './collectionStatistics'
import { FormatsPicture } from './FigurePictures'
import { FigureTile } from './FigureTile'
import { OwnedFormats } from './OwnedFormats'

type FormatsFigureProps = {
  readonly count: number
  readonly risesAs: NumberName | undefined
  readonly beers: readonly CollectedBeer[] | undefined
  readonly pathOf: (format: BeerFormat) => string
}

export function FormatsFigure({ count, risesAs, beers, pathOf }: FormatsFigureProps) {
  const { collection, common, profile } = useTexts()
  const [open, setOpen] = useState(false)
  const title = collection.formats(count)
  return (
    <>
      <FigureTile
        onOpen={beers === undefined || count === 0 ? undefined : () => setOpen(true)}
        count={count}
        risesAs={risesAs}
        noun={profile.figures.formats(count)}
        picture={<FormatsPicture />}
      />
      <Sheet open={open} title={title} closeLabel={common.close} onClose={() => setOpen(false)}>
        <OwnedFormats title={title} formats={countFormats(beers ?? [])} pathOf={pathOf} />
      </Sheet>
    </>
  )
}
