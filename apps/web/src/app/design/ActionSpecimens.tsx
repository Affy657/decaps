import { FlaskConical, Funnel, Heart, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { Chip } from '@/shared/components/Chip/Chip'
import { ChipLink } from '@/shared/components/Chip/ChipLink'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import styles from './ActionSpecimens.module.css'
import { Row, Specimen } from './Specimen'
import { useDesignTexts } from './useDesignTexts'

function ButtonSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="Button">
      <Button fullWidth>{texts.design.primary}</Button>
      <Button fullWidth variant="secondary">
        {texts.design.secondary}
      </Button>
      <Button fullWidth variant="danger">
        {texts.settings.deleteAccount}
      </Button>
      <Button variant="ghostDanger">{texts.settings.deleteAccount}</Button>
      <Button variant="ghost">{texts.design.ghost}</Button>
      <Button fullWidth loading>
        {texts.common.loading}
      </Button>
      <Button fullWidth>{texts.design.longLabel}</Button>
      <Row>
        <Button>{texts.common.close}</Button>
      </Row>
    </Specimen>
  )
}

function ChipSpecimen() {
  const texts = useDesignTexts()
  const [color, setColor] = useState<BeerColor>('blonde')
  return (
    <Specimen name="Chip">
      <Row>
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
      </Row>
      <Row>
        <Chip filled selected>
          {texts.collection.filter}
        </Chip>
        {BEER_COLORS.map((beerColor) => (
          <Chip key={beerColor} filled beerColor={beerColor}>
            {texts.collection.colorGroups[beerColor]}
          </Chip>
        ))}
      </Row>
      <Row>
        <Chip>{texts.design.emptyTitle}</Chip>
      </Row>
    </Specimen>
  )
}

function ChipLinkSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="ChipLink">
      <Row>
        {BEER_COLORS.map((beerColor) => (
          <ChipLink key={beerColor} to="/" beerColor={beerColor}>
            {texts.beer.colors[beerColor]}
          </ChipLink>
        ))}
        <ChipLink to="/">{texts.design.emptyTitle}</ChipLink>
      </Row>
    </Specimen>
  )
}

function IconButtonSpecimen() {
  const texts = useDesignTexts()
  const [liked, setLiked] = useState(false)
  return (
    <Specimen name="IconButton">
      <Row>
        <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="raised" />
        <IconButton icon={Heart} ariaLabel={texts.collection.liked} variant="raised" pressed />
        <IconButton icon={Funnel} ariaLabel={texts.collection.filter} variant="highlighted" />
        <IconButton icon={FlaskConical} ariaLabel={texts.simulation.open} variant="test" />
      </Row>
      <Card>
        <Row>
          <IconButton
            icon={Heart}
            ariaLabel={texts.beer.like}
            pressed={liked}
            onClick={() => setLiked(!liked)}
          />
          <IconButton icon={Heart} ariaLabel={texts.collection.liked} pressed />
          <IconButton icon={Trash2} ariaLabel={texts.removal.removeBeer} variant="danger" />
        </Row>
      </Card>
    </Specimen>
  )
}

function InfoBubbleSpecimen() {
  const texts = useDesignTexts()
  return (
    <Specimen name="InfoBubble">
      <InfoBubble
        ariaLabel={texts.common.about(texts.design.sampleMember)}
        icon={Heart}
        text={texts.design.longText}
      >
        <h3 className={styles.explained}>{texts.design.sampleMember}</h3>
      </InfoBubble>
      <InfoBubble
        ariaLabel={texts.common.about(texts.design.longBeer)}
        text={texts.design.emptyText}
      >
        <h3 className={styles.explained}>{texts.design.longBeer}</h3>
      </InfoBubble>
    </Specimen>
  )
}

export function ActionSpecimens() {
  const texts = useDesignTexts()
  return (
    <>
      <ButtonSpecimen />
      <Specimen name="ButtonLink">
        <ButtonLink to="/">{texts.notFound.action}</ButtonLink>
        <ButtonLink to="/" variant="secondary">
          {texts.design.secondary}
        </ButtonLink>
        <ButtonLink to="/">{texts.design.longLabel}</ButtonLink>
        <ButtonLink to="/" variant="ghost">
          {texts.design.ghost}
        </ButtonLink>
      </Specimen>
      <ChipSpecimen />
      <ChipLinkSpecimen />
      <IconButtonSpecimen />
      <InfoBubbleSpecimen />
    </>
  )
}
