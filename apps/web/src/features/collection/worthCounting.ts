import type { BeerTotals } from '@/shared/api/client'

const ENOUGH_TO_COUNT = 2

export const isWorthCounting = ({ memberCount }: BeerTotals) => memberCount >= ENOUGH_TO_COUNT
