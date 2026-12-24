import { hashKey, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

const DRAFT_KEY = ['draft']

type KeptDraft<Draft> = {
  readonly start: Draft
  readonly draft: Draft
}

const isSame = (one: unknown, other: unknown) => hashKey([one]) === hashKey([other])

export function useKeptDraft<Draft>(about: string, start: Draft) {
  const queryClient = useQueryClient()
  const key = [...DRAFT_KEY, about]
  const [kept, setKept] = useState(() => queryClient.getQueryData<KeptDraft<Draft>>(key))
  const change = (draft: Draft) => {
    const changed = { start, draft }
    queryClient.setQueryDefaults(DRAFT_KEY, { gcTime: Infinity })
    queryClient.setQueryData(key, changed)
    setKept(changed)
  }
  return [kept !== undefined && isSame(kept.start, start) ? kept.draft : start, change] as const
}
