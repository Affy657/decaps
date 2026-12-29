import type { NewTraits } from '@/shared/api/client'

export const hasDetails = ({ color, style, brand }: NewTraits, isDiscovery: boolean) =>
  isDiscovery || color !== null || style !== null || brand !== null
