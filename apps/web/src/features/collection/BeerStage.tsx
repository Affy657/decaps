import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandCap } from '@/features/beers/BrandCap'
import type { BeerFrameProps } from '@/features/beers/BeerFrame'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BeerStage.module.css'
import { openedFormat, stagedFormats } from './stagedFormats'

type BeerStageProps = {
  readonly beer: BeerFrameProps['beer'] & { readonly id: string }
  readonly formats: readonly { readonly format: BeerFormat }[]
  readonly children?: ReactNode
}

export function BeerStage({ beer, formats, children }: BeerStageProps) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.collection)
  const staged = stagedFormats(formats)
  const opened = openedFormat(formats)

  return (
    <div className={styles.stage}>
      <Bubbles moving />
      <div className={styles.toolbar}>
        <IconButton
          icon={ChevronLeft}
          ariaLabel={texts.common.back}
          variant="raised"
          onClick={goBack}
        />
        {children}
      </div>
      <ul className={clsx(styles.beers, staged.length <= 1 && styles.alone)}>
        {staged.map(({ format, scale }) => (
          <OpenedBeer key={format} beer={format === opened ? beer.id : undefined}>
            <li className={styles.beer} style={{ '--scale': String(scale) }}>
              <BeerPicture beer={beer} format={format} />
              <div className={styles.tag}>
                <FormatTag format={format} />
              </div>
            </li>
          </OpenedBeer>
        ))}
        {staged.length === 0 && (
          <li className={styles.beer}>
            <CrimpedFrame shape="portrait" photo={beer.catalogPhoto?.large} cutOut>
              {beer.catalogPhoto === null && <BrandCap />}
            </CrimpedFrame>
          </li>
        )}
      </ul>
      <div className={styles.foam}>
        <FoamEdge />
      </div>
    </div>
  )
}
