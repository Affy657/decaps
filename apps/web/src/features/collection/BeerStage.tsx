import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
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
import { FormatCount } from './FormatCount'
import { FormatFigures } from './FormatFigures'
import { ownedPlaces, type FormatPlace } from './formatPlaces'
import type { FormatsOnStage } from './shownFormats'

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
  readonly onStage: FormatsOnStage
  readonly formatsTitle: string
  readonly places?: readonly FormatPlace[]
  readonly backTo?: string
  readonly children?: ReactNode
}

export function BeerStage({
  beer,
  onStage: { formats, shown, onChoose },
  formatsTitle,
  places,
  backTo = PATHS.collection,
  children,
}: BeerStageProps) {
  const texts = useTexts()
  const goBack = useGoBack(backTo)
  const choices = places ?? ownedPlaces(formats)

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
      {shown !== undefined && choices.length > 1 && (
        <FormatChoice
          title={formatsTitle}
          places={choices}
          chosen={shown.format}
          onChoose={onChoose}
        />
      )}
      {places !== undefined && places.length > 1 && <FormatCount places={places} />}
      <div className={styles.foam}>
        <FoamEdge />
      </div>
    </div>
  )
}
