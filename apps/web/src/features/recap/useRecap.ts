import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { readAgain } from '@/features/collection/collectionCache'
import { RECAP_KEY, useSeeUntil } from '@/features/notifications/useReceivedNotifications'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type Recap } from '@/shared/api/client'
import { loadPageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { latestOf } from './recapRows'

type WrittenRecap = { readonly recap: Recap; readonly texts: PageTexts }

async function readRecap(): Promise<WrittenRecap> {
  const [answer, texts] = await Promise.all([apiClient.GET('/me/recap'), loadPageTexts()])
  return { recap: dataOf(answer), texts }
}

export function useRecap(isDue: boolean) {
  const queryClient = useQueryClient()
  const see = useSeeUntil()
  const [shown, setShown] = useState<WrittenRecap | null>(null)
  const [closed, setClosed] = useState<string | null>(null)
  const { data } = useQuery({
    queryKey: RECAP_KEY,
    queryFn: readRecap,
    enabled: isDue,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
  })
  const latest = data === undefined ? null : latestOf(data.recap)
  if (isDue && shown === null && data !== undefined && latest !== null && latest !== closed) {
    setShown(data)
  }

  const uncap = () => {
    if (shown === null) return
    const until = latestOf(shown.recap)
    if (until !== null) see(until)
    void readAgain(queryClient)
  }
  const close = () => {
    if (shown !== null) setClosed(latestOf(shown.recap))
    setShown(null)
  }
  return { shown, uncap, close }
}
