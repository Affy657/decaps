import { useEffect, useState } from 'react'
import { keepShownNumber, readShownNumber, type NumberName } from '../../shownNumbers'
import { CountingNumber } from './CountingNumber'

type RisingNumberProps = {
  readonly name: NumberName
  readonly value: number
  readonly write: (value: number) => string
  readonly isRank?: boolean
}

export function RisingNumber({ name, value, write, isRank = false }: RisingNumberProps) {
  const [shown, setShown] = useState(() => ({ value, before: readShownNumber(name) }))
  if (shown.value !== value) setShown({ value, before: shown.value })

  useEffect(() => keepShownNumber(name, value), [name, value])

  const { before } = shown
  const isStill = before === null || (isRank ? value >= before : value <= before)
  return <CountingNumber key={value} from={isStill ? value : before} to={value} write={write} />
}
