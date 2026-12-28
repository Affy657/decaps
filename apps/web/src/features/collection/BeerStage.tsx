import { ChevronLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BrandCap } from '@/features/beers/BrandCap'
import type { BeerFrameProps } from '@/features/beers/BeerFrame'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { amberAtTop } from '@/shared/topOfScreen'
import styles from './BeerStage.module.css'
import { FormatChoice } from './FormatChoice'
import { FormatFigures } from './FormatFigures'
import type { ShownFormat } from './shownFormats'

type StagedBeer = BeerFrameProps['beer'] & {
  readonly id?: string
  readonly alcoholByVolume: number | null
}

function BeerWithoutFormat({ beer }: { readonly beer: StagedBeer }) {
  return (
    <div className={styles.alone}>
      <CrimpedFrame shape="portrait" photo={beer.catalogPhoto?.large} cutOut>
        {beer.catalogPhoto === null && <BrandCap />}
      </CrimpedFrame>
    </div>
  )
}

type BeerStageProps = {
  readonly beer: StagedBeer
  readonly formats: readonly ShownFormat[]
  readonly formatsTitle: string
  readonly backTo?: string
  readonly children?: ReactNode
}

export function BeerStage({
  beer,
  formats,
  formatsTitle,
  backTo = PATHS.collection,
  children,
}: BeerStageProps) {
  const texts = useTexts()
  const goBack = useGoBack(backTo)
  const [chosen, setChosen] = useState(formats[0]?.format)
  const shown = formats.find(({ format }) => format === chosen) ?? formats[0]

  return (
    <div ref={amberAtTop} className={styles.stage}>
      <Bubbles moving />
      <div className={styles.toolbar}>
        <IconButton
          icon={ChevronLeft}
          ariaLabel={texts.common.back}
          variant="raised"
          onClick={goBack}
        />
        <div className={styles.tools}>{children}</div>
      </div>
      {shown === undefined ? (
        <BeerWithoutFormat beer={beer} />
      ) : (
        <div className={styles.beer}>
          <OpenedBeer beer={beer.id}>
            <div className={styles.picture}>
              <div key={shown.format} className={styles.standing}>
                <BeerPicture beer={beer} format={shown.format} />
              </div>
            </div>
          </OpenedBeer>
          <FormatFigures shown={shown} alcoholByVolume={beer.alcoholByVolume} />
        </div>
      )}
      {shown !== undefined && formats.length > 1 && (
        <FormatChoice
          title={formatsTitle}
          formats={formats}
          chosen={shown.format}
          onChoose={setChosen}
        />
      )}
      <div className={styles.foam}>
        <FoamEdge />
      </div>
    </div>
  )
}
