import { ChevronLeft } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BrandCap } from '@/features/beers/BrandCap'
import type { BeerFrameProps } from '@/features/beers/BeerFrame'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { OpenedBeer } from '@/features/beers/OpenedBeer'
import { Chip } from '@/shared/components/Chip/Chip'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamEdge } from '@/shared/components/Foam/FoamEdge'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './BeerStage.module.css'
import { FormatFigures } from './FormatFigures'
import { formatName } from './formatName'
import type { ShownFormat } from './shownFormats'

type StagedBeer = BeerFrameProps['beer'] & {
  readonly id?: string
  readonly alcoholByVolume: number | null
}

type FormatChoiceProps = {
  readonly title: string
  readonly formats: readonly ShownFormat[]
  readonly chosen: BeerFormat
  readonly onChoose: (format: BeerFormat) => void
}

function FormatChoice({ title, formats, chosen, onChoose }: FormatChoiceProps) {
  const texts = useTexts()
  return (
    <fieldset className={styles.choice} aria-label={title}>
      {formats.map(({ format }) => (
        <Chip
          key={format}
          selected={format === chosen}
          ariaLabel={formatName(format, texts)}
          onClick={() => onChoose(format)}
        >
          <span className={styles.drawing}>
            <FormatIcon format={format} />
          </span>
          {texts.beer.volume(volumeOf(format))}
        </Chip>
      ))}
    </fieldset>
  )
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
    <div className={styles.stage}>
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
