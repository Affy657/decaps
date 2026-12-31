import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import type { FriendWithBeer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { FORMAT_KEY, rightFormatPath } from '@/shared/paths'
import type { CollectedBeer } from './collectedBeer'

export type ShownFormat = {
  readonly format: BeerFormat
  readonly addedAt?: string
  readonly correctionPath?: string | undefined
}

export function collectedFormats({ id, formats }: CollectedBeer): readonly ShownFormat[] {
  return formats.map(({ format, addedAt, correctableCode }) => ({
    format,
    addedAt,
    correctionPath: correctableCode === null ? undefined : rightFormatPath(id, format),
  }))
}

export function formatsOfFriends(friends: readonly FriendWithBeer[]): readonly ShownFormat[] {
  return [...new Set(friends.flatMap(({ formats }) => formats))].map((format) => ({ format }))
}

export type FormatsOnStage = {
  readonly formats: readonly ShownFormat[]
  readonly shown: ShownFormat | undefined
  readonly onChoose: (format: BeerFormat) => void
}

export function useFormatsOnStage(formats: readonly ShownFormat[]): FormatsOnStage {
  const { state }: { readonly state: unknown } = useLocation()
  const [address, setAddress] = useSearchParams()
  const [chosen, setChosen] = useState(address.get(FORMAT_KEY))
  const shown = formats.find(({ format }) => format === chosen) ?? formats[0]
  const onChoose = (format: BeerFormat) => {
    setChosen(format)
    setAddress({ [FORMAT_KEY]: format }, { replace: true, preventScrollReset: true, state })
  }
  return { formats, shown, onChoose }
}
