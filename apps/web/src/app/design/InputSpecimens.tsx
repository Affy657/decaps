import { useState } from 'react'
import { Card } from '@/shared/components/Card/Card'
import { Field } from '@/shared/components/Field/Field'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { MAX_RATING, MIN_RATING, toRating, type Rating } from '@/shared/domain/rating'
import { useTexts } from '@/shared/i18n/useTexts'
import { Specimen } from './Specimen'

const INITIAL_RATING = toRating(3.5)
const SHOWN_RATINGS = [null, toRating(MIN_RATING), toRating(MAX_RATING)]

function StarRatingSpecimen() {
  const texts = useTexts()
  const [rating, setRating] = useState<Rating | null>(INITIAL_RATING)
  return (
    <Specimen name="StarRating">
      <Card>
        <StarRating
          value={rating}
          ariaLabel={texts.beer.ratingLabel}
          formatValue={texts.beer.ratingValue}
          onChange={setRating}
        />
        {SHOWN_RATINGS.map((shown) => (
          <StarRating
            key={shown}
            value={shown}
            ariaLabel={texts.beer.ratingLabel}
            formatValue={texts.beer.ratingValue}
          />
        ))}
      </Card>
    </Specimen>
  )
}

export function InputSpecimens() {
  const texts = useTexts()
  return (
    <>
      <Specimen name="Field">
        <Field label={texts.design.fieldLabel} hint={texts.design.fieldHint}>
          {(control) => <input {...control} defaultValue={texts.design.samplePlayer} />}
        </Field>
        <Field label={texts.design.fieldLabel} error={texts.design.fieldError}>
          {(control) => <input {...control} />}
        </Field>
        <Field label={texts.design.longLabel} hint={texts.design.longText}>
          {(control) => <input {...control} defaultValue={texts.design.longBeer} />}
        </Field>
      </Specimen>
      <StarRatingSpecimen />
    </>
  )
}
