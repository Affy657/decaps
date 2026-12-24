import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandCap } from '@/features/beers/BrandCap'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { FormatTag } from '@/features/beers/FormatTag'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BeerStage.module.css'
import { stagedFormats } from './stagedFormats'

type BeerStageProps = {
  readonly name: string
  readonly photo: string | null
  readonly formats: readonly { readonly format: BeerFormat }[]
  readonly children?: ReactNode
}

export function BeerStage({ name, photo, formats, children }: BeerStageProps) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.collection)
  const staged = stagedFormats(formats)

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
          <li key={format} className={styles.beer} style={{ '--scale': String(scale) }}>
            <BeerPicture name={name} photo={photo} format={format} />
            <div className={styles.tag}>
              <FormatTag format={format} />
            </div>
          </li>
        ))}
        {staged.length === 0 && (
          <li className={styles.beer}>
            <CrimpedFrame shape="portrait" photo={photo ?? undefined}>
              {photo === null && <BrandCap />}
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
