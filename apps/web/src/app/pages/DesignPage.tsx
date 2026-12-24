import { clsx } from 'clsx'
import { Funnel, Heart } from 'lucide-react'
import { useState } from 'react'
import { BeerFrame } from '@/features/beers/BeerFrame'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import { BEER_FORMATS } from '@/shared/domain/format'
import { toRating, type Rating } from '@/shared/domain/rating'
import { Badge } from '@/shared/components/Badge/Badge'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { Chip } from '@/shared/components/Chip/Chip'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { Field } from '@/shared/components/Field/Field'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { FoamBand } from '@/shared/components/Foam/FoamBand'
import { FoamCollar } from '@/shared/components/Foam/FoamCollar'
import { FormatIcon } from '@/shared/components/FormatIcon/FormatIcon'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Rays } from '@/shared/components/Rays/Rays'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { ProgressBar } from '@/shared/components/ProgressBar/ProgressBar'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { photoOf } from '@/features/beers/beerPhotos'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './DesignPage.module.css'

const SAMPLE_PHOTO = photoOf({ name: 'La Factice Blonde', format: 'can50' })
const SAMPLE_PROGRESS = 0.55
const BADGE_COLORS = ['black', 'blonde', 'amber', 'red', 'brown', 'green'] as const
const INITIAL_RATING = toRating(3.5)

function ComponentGallery() {
  const texts = useTexts()
  const [rating, setRating] = useState<Rating | null>(INITIAL_RATING)
  const [liked, setLiked] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [color, setColor] = useState<BeerColor>('blonde')

  return (
    <div className={styles.gallery}>
      <StickerTitle size="lg">{texts.newBeer.title}</StickerTitle>
      <StickerTitle>{texts.scan.aim}</StickerTitle>
      <div className={styles.stage}>
        <Rays moving />
        <FoamCollar />
      </div>
      <div className={styles.row}>
        <Cap>{texts.common.appName}</Cap>
        <Cap tone="red">
          <Heart aria-hidden="true" />
        </Cap>
        <Cap tone="open">{texts.beerPage.unrated}</Cap>
        <Cap tone="accent">{texts.navigation.scan}</Cap>
      </div>
      <div className={styles.row}>
        <CrimpedFrame photo={SAMPLE_PHOTO} />
        <CrimpedFrame muted photo={SAMPLE_PHOTO} />
        <CrimpedFrame>
          <Cap>{texts.common.appName}</Cap>
        </CrimpedFrame>
      </div>
      <div className={styles.frames}>
        <CrimpedFrame shape="portrait" photo={SAMPLE_PHOTO} beerColor="red" />
        <BeerFrame name={texts.design.sampleBeer} color="blonde" format="keg500" />
        <CrimpedFrame shape="portrait" look="filling" />
        <CrimpedFrame shape="portrait" look="strongGhost">
          {texts.collection.firstBeer}
        </CrimpedFrame>
        <CrimpedFrame shape="portrait" look="ghost" />
      </div>
      <div className={styles.band}>
        <FoamBand />
      </div>
      <ProgressBar ratio={SAMPLE_PROGRESS} ariaLabel={texts.newBeer.level(1)} />
      <div className={styles.row}>
        {BEER_COLORS.map((beerColor) => (
          <Chip
            key={beerColor}
            beerColor={beerColor}
            selected={beerColor === color}
            onClick={() => setColor(beerColor)}
          >
            {texts.beer.colors[beerColor]}
          </Chip>
        ))}
      </div>
      <div className={styles.row}>
        {BEER_COLORS.map((beerColor) => (
          <Chip key={beerColor} filled beerColor={beerColor}>
            {texts.collection.colorGroups[beerColor]}
          </Chip>
        ))}
      </div>
      <div className={styles.row}>
        <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="raised" />
        <IconButton icon={Heart} ariaLabel={texts.collection.liked} variant="raised" pressed />
        <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="highlighted" />
      </div>
      <Card>
        <p className={styles.cardTitle}>{texts.design.sampleBeer}</p>
        <p className={styles.cardText}>{texts.design.sampleStyle}</p>
      </Card>
      <Card className={styles.row}>
        <StarRating
          value={rating}
          ariaLabel={texts.beer.ratingLabel}
          formatValue={texts.beer.ratingValue}
          onChange={setRating}
        />
        <IconButton
          icon={Heart}
          ariaLabel={texts.beer.like}
          pressed={liked}
          onClick={() => setLiked(!liked)}
        />
      </Card>
      <div className={styles.row}>
        {BADGE_COLORS.map((badgeColor) => (
          <Badge key={badgeColor} color={badgeColor}>
            {initialOf(texts.design.sampleMember)}
          </Badge>
        ))}
      </div>
      <PageHeader title={texts.design.sampleMember}>
        <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="highlighted" />
      </PageHeader>
      <FoamBank />
      <div className={styles.row}>
        <Spinner ariaLabel={texts.common.loading} />
        <Spinner size="lg" ariaLabel={texts.common.loading} />
      </div>
      <Button fullWidth>{texts.design.primary}</Button>
      <Button fullWidth variant="secondary" onClick={() => setSheetOpen(true)}>
        {texts.design.sheetOpen}
      </Button>
      <ButtonLink to="/">{texts.notFound.action}</ButtonLink>
      <ButtonLink to="/" variant="secondary">
        {texts.notFound.action}
      </ButtonLink>
      <Button fullWidth variant="ghost">
        {texts.design.ghost}
      </Button>
      <Field label={texts.design.fieldLabel} hint={texts.design.fieldHint}>
        {(control) => <input {...control} />}
      </Field>
      <Field label={texts.design.fieldLabel} error={texts.design.fieldError}>
        {(control) => <input {...control} />}
      </Field>
      <MessageScreen
        title={texts.design.emptyTitle}
        description={texts.design.emptyText}
        picture={<Cap>{texts.common.appName}</Cap>}
      >
        <Button fullWidth>{texts.design.primary}</Button>
        <Button fullWidth variant="secondary">
          {texts.design.secondary}
        </Button>
      </MessageScreen>
      <Card className={styles.row}>
        {BEER_FORMATS.map((format) => (
          <FormatIcon key={format} format={format} />
        ))}
      </Card>
      <div className={clsx(styles.row, styles.chosen)}>
        {BEER_FORMATS.map((format) => (
          <FormatIcon key={format} format={format} />
        ))}
      </div>
      <Sheet
        open={sheetOpen}
        title={texts.design.sheetTitle}
        closeLabel={texts.common.close}
        onClose={() => setSheetOpen(false)}
        footer={
          <Button fullWidth onClick={() => setSheetOpen(false)}>
            {texts.design.primary}
          </Button>
        }
      >
        <p>{texts.design.sheetText}</p>
      </Sheet>
    </div>
  )
}

export function DesignPage() {
  const texts = useTexts()
  return (
    <main className={styles.page}>
      <section data-theme="light" className={styles.theme}>
        <h1 className={styles.title}>{texts.design.light}</h1>
        <ComponentGallery />
      </section>
      <section data-theme="dark" className={styles.theme}>
        <h1 className={styles.title}>{texts.design.dark}</h1>
        <ComponentGallery />
      </section>
    </main>
  )
}
