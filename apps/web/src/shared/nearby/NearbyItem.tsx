import { useCallback, useState, type ComponentProps } from 'react'
import { IsDrawn } from './isDrawn'
import { wasNear, watchNearby } from './watchNearby'

const FIRST_ITEMS = 15

type NearbyItemProps = Omit<ComponentProps<'li'>, 'ref'> & {
  readonly name: string
  readonly place: number
}

export function NearbyItem({ name, place, ...item }: NearbyItemProps) {
  const [isNear, setIsNear] = useState(() => wasNear(name))
  const watch = useCallback(
    (shown: HTMLLIElement) => watchNearby(shown, name, () => setIsNear(true)),
    [name],
  )
  return (
    <IsDrawn value={isNear || place < FIRST_ITEMS}>
      <li ref={watch} {...item} />
    </IsDrawn>
  )
}
