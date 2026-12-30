const TALLEST_PILE = 10

export function pileHeight(beerCount: number, tallestBeerCount: number): number {
  const beersPerCap = Math.max(1, tallestBeerCount / TALLEST_PILE)
  return Math.max(1, Math.round(beerCount / beersPerCap))
}
