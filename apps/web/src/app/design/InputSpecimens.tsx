import { Coffee, Hop, Palette } from 'lucide-react'
import { useId, useState } from 'react'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { ChoiceCard } from '@/shared/components/ChoiceCard/ChoiceCard'
import { CoveringRadio } from '@/shared/components/CoveringRadio/CoveringRadio'
import { Field } from '@/shared/components/Field/Field'
import { LevelScale } from '@/shared/components/LevelScale/LevelScale'
import { RatingInput } from '@/shared/components/RatingInput/RatingInput'
import { SearchField } from '@/shared/components/SearchField/SearchField'
import { SuggestedTexts } from '@/shared/components/SearchField/SuggestedTexts'
import { SelectField } from '@/shared/components/SelectField/SelectField'
import { StarRating } from '@/shared/components/StarRating/StarRating'
import { Toggle } from '@/shared/components/Toggle/Toggle'
import { MAX_RATING, MIN_RATING, toRating, type Rating } from '@/shared/domain/rating'
import { toIntensity } from '@/shared/domain/taste'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './InputSpecimens.module.css'
import { Row, Specimen } from './Specimen'

const INITIAL_RATING = toRating(3.5)
const SHOWN_RATINGS = [null, INITIAL_RATING, toRating(MIN_RATING), toRating(MAX_RATING)]

function RatingInputSpecimen() {
  const texts = useTexts()
  const [rating, setRating] = useState<Rating | null>(INITIAL_RATING)
  return (
    <Specimen name="RatingInput">
      <Card>
        <RatingInput
          value={rating}
          ariaLabel={texts.beer.ratingLabel}
          formatValue={texts.beer.ratingValue}
          formatCap={texts.beer.ratingCap}
          onChange={setRating}
        />
      </Card>
    </Specimen>
  )
}

function StarRatingSpecimen() {
  const texts = useTexts()
  return (
    <Specimen name="StarRating">
      <Card>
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

function LevelScaleSpecimen() {
  const { taste } = useTexts()
  const { design } = usePageTexts()
  const [level, setLevel] = useState(toIntensity(3))
  return (
    <Specimen name="LevelScale">
      <LevelScale
        icon={Hop}
        name={taste.flavors.bitter}
        value={level}
        formatLevel={taste.level}
        onChange={setLevel}
      />
      <LevelScale
        icon={Coffee}
        name={design.longLabel}
        value={null}
        formatLevel={taste.level}
        onChange={setLevel}
      />
    </Specimen>
  )
}

function SearchFieldSpecimen() {
  const { collection } = useTexts()
  const { design } = usePageTexts()
  const [typed, setTyped] = useState(design.longBeer)
  const close = { label: collection.closeSearch, onClose: () => setTyped('') }
  return (
    <Specimen name="SearchField">
      <SearchField label={design.fieldLabel} value="" onChange={setTyped} />
      <SearchField label={design.fieldLabel} value={typed} onChange={setTyped} close={close} />
      <SuggestedTexts
        texts={[
          { text: design.sampleBeer, count: 1 },
          { text: design.longBeer, count: 1 },
        ]}
        typed={design.sampleBeer.slice(0, 2)}
        onChoose={setTyped}
      />
    </Specimen>
  )
}

const BEERS = ['sampleBeer', 'longBeer'] as const

function SelectFieldSpecimen() {
  const { design } = usePageTexts()
  const [chosen, setChosen] = useState<(typeof BEERS)[number] | null>('longBeer')
  return (
    <Specimen name="SelectField">
      {[null, chosen].map((value) => (
        <SelectField
          key={value}
          label={value === null ? design.fieldLabel : design.longLabel}
          choices={BEERS}
          value={value}
          noneLabel={design.sampleMember}
          nameOf={(beer) => design[beer]}
          onChange={setChosen}
        />
      ))}
    </Specimen>
  )
}

const BADGES = ['green', 'amber'] as const

function ChoiceCardSpecimen() {
  const texts = useTexts()
  const group = useId()
  const [chosen, setChosen] = useState<(typeof BADGES)[number]>('green')
  return (
    <Specimen name="ChoiceCard">
      {BADGES.map((badge) => (
        <ChoiceCard
          key={badge}
          icon={Palette}
          group={group}
          chosen={badge === chosen}
          onChoose={() => setChosen(badge)}
        >
          {texts.newProfile.badgeColors[badge]}
        </ChoiceCard>
      ))}
    </Specimen>
  )
}

function CoveringRadioSpecimen() {
  const texts = useTexts()
  const group = useId()
  const [chosen, setChosen] = useState<(typeof BADGES)[number]>('green')
  return (
    <Specimen name="CoveringRadio">
      <Row>
        {BADGES.map((badge) => (
          <label key={badge} className={styles.answer}>
            <CoveringRadio
              name={group}
              checked={badge === chosen}
              onChange={() => setChosen(badge)}
            />
            <Cap tone={badge === chosen ? 'brown' : 'open'} />
            {texts.newProfile.badgeColors[badge]}
          </label>
        ))}
      </Row>
    </Specimen>
  )
}

function ToggleSpecimen() {
  const { feedback } = useTexts()
  const [isOn, setIsOn] = useState(true)
  return (
    <Specimen name="Toggle">
      <Card>
        <Row>
          <Toggle ariaLabel={feedback.sounds} on={isOn} onChange={setIsOn} />
          <Toggle ariaLabel={feedback.vibrations} on={!isOn} onChange={() => setIsOn(!isOn)} />
        </Row>
      </Card>
    </Specimen>
  )
}

export function InputSpecimens() {
  const { design } = usePageTexts()
  return (
    <>
      <Specimen name="Field">
        <Field label={design.fieldLabel} hint={design.fieldHint}>
          {(control) => <input {...control} defaultValue={design.sampleMember} />}
        </Field>
        <Field label={design.fieldLabel} error={design.fieldError}>
          {(control) => <input {...control} />}
        </Field>
        <Field label={design.longLabel} hint={design.longText}>
          {(control) => <input {...control} defaultValue={design.longBeer} />}
        </Field>
      </Specimen>
      <SearchFieldSpecimen />
      <SelectFieldSpecimen />
      <ChoiceCardSpecimen />
      <CoveringRadioSpecimen />
      <ToggleSpecimen />
      <RatingInputSpecimen />
      <StarRatingSpecimen />
      <LevelScaleSpecimen />
    </>
  )
}
