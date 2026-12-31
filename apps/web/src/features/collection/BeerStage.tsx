import { clsx } from 'clsx'
import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandCap } from '@/features/beers/BrandCap'
import type { BeerFrameProps } from '@/features/beers/BeerFrame'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { OutlinedFrame } from '@/features/beers/OutlinedFrame'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import type { Explanation } from '@/shared/components/WithInfo/explanation'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { amberAtTop } from '@/shared/topOfScreen'
import styles from './BeerStage.module.css'
import { BeerTitle, type TitledBeer } from './BeerTitle'
import { FormatChoice } from './FormatChoice'
import { formatName } from './formatName'
import { ownedPlaces, type FormatPlace } from './formatPlaces'
import type { FormatsOnStage } from './shownFormats'

const LONG_NAME = 50

type StagedBeer = BeerFrameProps['beer'] & TitledBeer & { readonly id?: string }

function BeerWithoutFormat({ beer }: { readonly beer: StagedBeer }) {
  return (
    <div className={styles.alone}>
      {beer.isToFind === true ? (
        <OutlinedFrame format={null} isToFind look="strongGhost" />
      ) : (
        <CrimpedFrame shape="portrait" photo={beer.catalogPhoto?.large} cutOut>
          {beer.catalogPhoto === null && <BrandCap />}
        </CrimpedFrame>
      )}
    </div>
  )
}

type BeerStageProps = {
  readonly beer: StagedBeer
  readonly onStage: FormatsOnStage
  readonly formatsTitle: string
  readonly places?: readonly FormatPlace[]
  readonly backTo?: string
  readonly info?: Explanation | undefined
  readonly formatsGuide?: ReactNode
  readonly onPhoto?: ReactNode
  readonly children?: ReactNode
}

export function BeerStage({
  beer,
  onStage: { formats, shown, onChoose },
  formatsTitle,
  places,
  backTo = PATHS.collection,
  info,
  formatsGuide,
  onPhoto,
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
      <div className={clsx(styles.beer, beer.name.length > LONG_NAME && styles.longName)}>
        {shown === undefined ? (
          <BeerWithoutFormat beer={beer} />
        ) : (
          <OpenedBeer beer={beer.id}>
            <div className={styles.picture}>
              <div key={shown.format} className={styles.standing}>
                <BeerPicture beer={beer} format={shown.format} />
                {onPhoto}
              </div>
            </div>
          </OpenedBeer>
        )}
        <BeerTitle beer={beer} shown={shown} info={info} />
      </div>
      {shown !== undefined && (
        <div className={styles.formats}>
          {choices.length > 1 ? (
            <FormatChoice
              title={formatsTitle}
              places={choices}
              chosen={shown.format}
              onChoose={onChoose}
            />
          ) : (
            <p className={styles.onlyFormat}>{formatName(shown.format, texts)}</p>
          )}
          {formatsGuide}
        </div>
      )}
      <div className={styles.foam}>
        <FoamEdge />
      </div>
    </div>
  )
}
