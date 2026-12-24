import { Heart } from 'lucide-react'
import { useState } from 'react'
import { BEER_COLORS, CONTAINERS, type BeerColor } from '@/shared/domain/beer'
import { toRating, type Rating } from '@/shared/domain/rating'
import { Avatar } from '@/shared/components/Avatar/Avatar'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { Chip } from '@/shared/components/Chip/Chip'
import { Field } from '@/shared/components/Field/Field'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { Silhouette } from '@/shared/components/Silhouette/Silhouette'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './DesignPage.module.css'

const SAMPLE_LABEL_COLOR = '#f4e7c8'
const SAMPLE_CAP_COLOR = '#5a1520'
const SAMPLE_AVATAR_COLOR = '#de8a2e'
const INITIAL_RATING = toRating(3.5)

function ComponentGallery() {
  const texts = useTexts()
  const [rating, setRating] = useState<Rating | null>(INITIAL_RATING)
  const [liked, setLiked] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [color, setColor] = useState<BeerColor>('blonde')

  return (
    <div className={styles.gallery}>
      <div className={styles.row}>
        {CONTAINERS.map((container) => (
          <Silhouette
            key={container}
            container={container}
            color={color}
            labelColor={SAMPLE_LABEL_COLOR}
            capColor={SAMPLE_CAP_COLOR}
            ariaLabel={texts.beer.containers[container]}
          />
        ))}
      </div>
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
      <Card>
        <p className={styles.cardTitle}>{texts.design.sampleBeer}</p>
        <p className={styles.cardText}>{texts.design.sampleStyle}</p>
      </Card>
      <div className={styles.row}>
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
      </div>
      <div className={styles.row}>
        <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} size="sm" />
        <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} />
        <Avatar name={texts.design.samplePlayer} color={SAMPLE_AVATAR_COLOR} size="lg" />
        <Spinner ariaLabel={texts.common.loading} />
      </div>
      <Button fullWidth>{texts.design.primary}</Button>
      <Button fullWidth variant="secondary" onClick={() => setSheetOpen(true)}>
        {texts.design.sheetOpen}
      </Button>
      <Button fullWidth variant="ghost">
        {texts.design.ghost}
      </Button>
      <Field label={texts.design.fieldLabel} hint={texts.design.fieldHint}>
        {(control) => <input {...control} />}
      </Field>
      <Field label={texts.design.fieldLabel} error={texts.design.fieldError}>
        {(control) => <input {...control} />}
      </Field>
      <StateMessage title={texts.design.emptyTitle} description={texts.design.emptyText} />
      <Sheet
        open={sheetOpen}
        title={texts.design.sheetTitle}
        closeLabel={texts.common.close}
        onClose={() => setSheetOpen(false)}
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
