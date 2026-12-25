import { Candy, Cherry, Citrus, Coffee, Hop, type LucideIcon } from 'lucide-react'
import type { Flavor } from '@/shared/domain/taste'

export const FLAVOR_ICONS: Readonly<Record<Flavor, LucideIcon>> = {
  bitter: Hop,
  sweet: Candy,
  sour: Citrus,
  fruity: Cherry,
  roasted: Coffee,
}
