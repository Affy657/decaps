import { clsx } from 'clsx'
import { Heart } from 'lucide-react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { photoOf } from '@/features/beers/beerPhotos'
import { Cap } from '@/shared/components/Cap/Cap'
import { CAP_SHAPE_SIZE, CRIMPED_EDGE } from '@/shared/components/Cap/capShapes'
import { Card } from '@/shared/components/Card/Card'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { HardShadow } from '@/shared/components/HardShadow/HardShadow'
import { BEER_COLORS } from '@/shared/domain/beer'
import { BEER_FORMATS } from '@/shared/domain/format'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerSpecimens.module.css'
import { Row, Specimen } from './Specimen'

const SHAPE_BOX = `0 0 ${CAP_SHAPE_SIZE} ${CAP_SHAPE_SIZE}`
const SAMPLE_PHOTO = photoOf({ name: 'La Factice Blonde', format: 'can50' })

function CapSpecimen() {
  const texts = useTexts()
  return (
    <Specimen name="Cap">
      <Row>
        <Cap>{texts.common.appName}</Cap>
        <Cap tone="red">
          <Heart aria-hidden="true" />
        </Cap>
        <Cap tone="open">{texts.beer.ratingCap(null)}</Cap>
        <Cap tone="accent">{texts.navigation.scan}</Cap>
      </Row>
    </Specimen>
  )
}

function HardShadowSpecimen() {
  return (
    <Specimen name="HardShadow">
      <span className={styles.shadowed}>
        <HardShadow>
          <svg viewBox={SHAPE_BOX} aria-hidden="true">
            <path d={CRIMPED_EDGE} />
          </svg>
        </HardShadow>
        <svg className={styles.shape} viewBox={SHAPE_BOX} aria-hidden="true">
          <path d={CRIMPED_EDGE} />
        </svg>
      </span>
    </Specimen>
  )
}

function CrimpedFrameSpecimen() {
  const texts = useTexts()
  return (
    <Specimen name="CrimpedFrame">
      <div className={styles.squares}>
        <CrimpedFrame photo={SAMPLE_PHOTO} />
        <CrimpedFrame muted photo={SAMPLE_PHOTO} />
        <CrimpedFrame />
      </div>
      <div className={styles.portraits}>
        {BEER_COLORS.map((beerColor) => (
          <CrimpedFrame
            key={beerColor}
            shape="portrait"
            photo={SAMPLE_PHOTO}
            cutOut
            beerColor={beerColor}
          />
        ))}
        <CrimpedFrame shape="portrait" look="filling" />
        <CrimpedFrame shape="portrait" look="strongGhost">
          <span className={styles.inside}>{texts.collection.firstBeer}</span>
        </CrimpedFrame>
        <CrimpedFrame shape="portrait" look="ghost" />
      </div>
    </Specimen>
  )
}

function FormatIconSpecimen() {
  const icons = BEER_FORMATS.map((format) => <FormatIcon key={format} format={format} />)
  return (
    <Specimen name="FormatIcon">
      <Card className={styles.icons}>{icons}</Card>
      <div className={clsx(styles.icons, styles.chosen)}>{icons}</div>
    </Specimen>
  )
}

export function BeerSpecimens() {
  const { design } = usePageTexts()
  const sample = { name: design.sampleBeer, color: 'blonde', catalogPhoto: null } as const
  return (
    <>
      <CapSpecimen />
      <HardShadowSpecimen />
      <CrimpedFrameSpecimen />
      <Specimen name="BeerFrame">
        <div className={styles.portraits}>
          <BeerFrame beer={sample} format="can50" />
          <BeerFrame beer={sample} format="keg500" />
          <BeerFrame beer={sample} format="can50" formatCount={2} />
          <BeerFrame beer={sample} format="can50" formatCount={3} />
        </div>
      </Specimen>
      <FormatIconSpecimen />
    </>
  )
}
