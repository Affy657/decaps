import { useState, type UIEvent } from 'react'

const PILES_IN_BLOCK = 7
const BLOCKS_AROUND = [-2, -1, 0, 1]

const blockOf = (place: number) => Math.floor(place / PILES_IN_BLOCK)

export function useDrawnPiles(count: number, first: number) {
  const [seenBlocks, setSeenBlocks] = useState<ReadonlySet<number>>(() => new Set([blockOf(first)]))
  const seeMore = ({ currentTarget }: UIEvent<HTMLElement>) => {
    const { scrollLeft, scrollWidth } = currentTarget
    const block = blockOf((scrollLeft / scrollWidth) * count)
    setSeenBlocks((seen) => (seen.has(block) ? seen : new Set([...seen, block])))
  }
  const isDrawn = (place: number) =>
    BLOCKS_AROUND.some((around) => seenBlocks.has(blockOf(place) + around))
  return { isDrawn, seeMore }
}
