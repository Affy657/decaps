import { FlaskConical, SlidersHorizontal, Heart, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { Chip } from '@/shared/components/Chip/Chip'
import { ChipLink } from '@/shared/components/Chip/ChipLink'
import { GhostChip } from '@/shared/components/Chip/GhostChip'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { InfoBubble } from '@/shared/components/InfoBubble/InfoBubble'
import { SectionTabs } from '@/shared/components/SectionTabs/SectionTabs'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ActionSpecimens.module.css'
import { Row, Specimen } from './Specimen'

function ButtonSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="Button">
      <Button fullWidth>{design.primary}</Button>
      <Button fullWidth variant="secondary">
        {design.secondary}
      </Button>
      <Button fullWidth variant="danger">
        {texts.settings.deleteAccount}
      </Button>
      <Button variant="ghostDanger">{texts.settings.deleteAccount}</Button>
      <Button variant="ghost">{design.ghost}</Button>
      <Button fullWidth loading>
        {texts.common.loading}
      </Button>
      <Button fullWidth>{design.longLabel}</Button>
      <Row>
        <Button>{texts.common.close}</Button>
      </Row>
    </Specimen>
  )
}

function ChipSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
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
        <Chip selected>{texts.collection.all}</Chip>
        <Chip>{design.emptyTitle}</Chip>
      </Row>
    </Specimen>
  )
}

function ChipLinkSpecimen() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="ChipLink">
      <Row>
        {BEER_COLORS.map((beerColor) => (
          <ChipLink key={beerColor} to="/" beerColor={beerColor}>
            {texts.beer.colors[beerColor]}
          </ChipLink>
        ))}
        <ChipLink to="/">{design.emptyTitle}</ChipLink>
      </Row>
    </Specimen>
  )
}

function GhostChipSpecimen() {
  const { beer } = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="GhostChip">
      <Row>
        {[beer.volume(33), design.emptyTitle].map((text) => (
          <GhostChip key={text} ariaLabel={text}>
            {text}
          </GhostChip>
        ))}
      </Row>
    </Specimen>
  )
}

function IconButtonSpecimen() {
  const texts = useTexts()
  const [liked, setLiked] = useState(false)
  return (
    <Specimen name="IconButton">
      <Row>
        <IconButton
          icon={SlidersHorizontal}
          ariaLabel={texts.collection.arrange}
          variant="raised"
        />
        <IconButton
          icon={SlidersHorizontal}
          ariaLabel={texts.collection.arrangeAndFilter(2)}
          variant="raised"
          count={2}
        />
        <IconButton icon={Heart} ariaLabel={texts.collection.liked} variant="raised" pressed />
        <IconButton
          icon={SlidersHorizontal}
          ariaLabel={texts.collection.arrange}
          variant="highlighted"
        />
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
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <Specimen name="InfoBubble">
      <InfoBubble
        ariaLabel={texts.common.about(design.sampleMember)}
        icon={Heart}
        text={design.longText}
      >
        <h3 className={styles.explained}>{design.sampleMember}</h3>
      </InfoBubble>
      <InfoBubble ariaLabel={texts.common.about(design.longBeer)} text={design.emptyText}>
        <h3 className={styles.explained}>{design.longBeer}</h3>
      </InfoBubble>
    </Specimen>
  )
}

function SectionTabsSpecimen() {
  const { friends, map, series, wishes } = useTexts()
  return (
    <Specimen name="SectionTabs">
      <SectionTabs
        ariaLabel={friends.title}
        tabs={[
          { to: '/design', name: friends.leaderboard },
          { to: '/', name: series.title },
        ]}
      />
      <SectionTabs
        ariaLabel={series.title}
        tabs={[
          { to: '/', name: series.title },
          { to: '/design', name: map.title },
          { to: '/legal', name: wishes.card },
        ]}
      />
    </Specimen>
  )
}

export function ActionSpecimens() {
  const texts = useTexts()
  const { design } = usePageTexts()
  return (
    <>
      <ButtonSpecimen />
      <Specimen name="ButtonLink">
        <ButtonLink to="/">{texts.notFound.action}</ButtonLink>
        <ButtonLink to="/" variant="secondary">
          {design.secondary}
        </ButtonLink>
        <ButtonLink to="/">{design.longLabel}</ButtonLink>
        <ButtonLink to="/" variant="ghost">
          {design.ghost}
        </ButtonLink>
      </Specimen>
      <ChipSpecimen />
      <ChipLinkSpecimen />
      <GhostChipSpecimen />
      <IconButtonSpecimen />
      <InfoBubbleSpecimen />
      <SectionTabsSpecimen />
    </>
  )
}
