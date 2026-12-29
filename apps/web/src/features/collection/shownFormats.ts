import { useState } from 'react'
import type { FriendWithBeer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { rightFormatPath } from '@/shared/paths'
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
  const [chosen, setChosen] = useState(formats[0]?.format)
  const shown = formats.find(({ format }) => format === chosen) ?? formats[0]
  return { formats, shown, onChoose: setChosen }
}
