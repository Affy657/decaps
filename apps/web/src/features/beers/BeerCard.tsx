import type { ScannedBeer } from '@/shared/api/client'
import { Card } from '@/shared/components/Card/Card'
import { Silhouette } from '@/shared/components/Silhouette/Silhouette'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './BeerCard.module.css'

type BeerCardProps = {
  readonly beer: ScannedBeer
}

export function BeerCard({ beer }: BeerCardProps) {
  const texts = useTexts()
  const facts = [
    texts.beer.colors[beer.color],
    beer.style === null ? null : texts.beer.styles[beer.style],
    beer.alcoholByVolume === null ? null : texts.beer.alcohol(beer.alcoholByVolume),
    beer.volumeCentiliters === null ? null : texts.beer.volume(beer.volumeCentiliters),
  ].filter((fact) => fact !== null)

  return (
    <Card as="article" className={styles.card}>
      <Silhouette
        container={beer.container}
        color={beer.color}
        labelColor={beer.labelColor}
        capColor={beer.capColor}
        size="md"
      />
      <h2 className={styles.name}>{beer.name}</h2>
      <p className={styles.facts}>{facts.join(', ')}</p>
    </Card>
  )
}
