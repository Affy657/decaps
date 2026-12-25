import type { NewTraits } from '@/shared/api/client'

export const hasFirstTime = ({ color, style, brand }: NewTraits) =>
  color !== null || style !== null || brand !== null
