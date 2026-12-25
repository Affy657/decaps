import { ViewTransition, type ReactNode } from 'react'

type OpenedBeerProps = {
  readonly beer: string | undefined
  readonly children: ReactNode
}

export function OpenedBeer({ beer, children }: OpenedBeerProps) {
  return (
    <ViewTransition
      name={beer === undefined ? 'auto' : `beer-${beer}`}
      default="none"
      share="opened-beer"
    >
      {children}
    </ViewTransition>
  )
}
