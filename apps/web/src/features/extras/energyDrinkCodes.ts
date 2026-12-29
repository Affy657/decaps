import type { Gtin } from '@/shared/domain/gtin'

const RED_BULL = '09002490'

export const isEnergyDrinkCode = (gtin: Gtin) => gtin.startsWith(RED_BULL)
