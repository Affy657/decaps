import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useEffectEvent, useState } from 'react'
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

function useOpenedAgain(act: () => void): void {
  const actNow = useEffectEvent(act)
  useEffect(() => {
    const follow = () => {
      if (!document.hidden) actNow()
    }
    document.addEventListener('visibilitychange', follow)
    return () => document.removeEventListener('visibilitychange', follow)
  }, [])
}

export function useRecap(isDue: boolean) {
  const queryClient = useQueryClient()
  const see = useSeeUntil()
  const [shown, setShown] = useState<WrittenRecap | null>(null)
  const [closed, setClosed] = useState<string | null>(null)
  const [isOver, setIsOver] = useState(false)
  const isAwaited = isDue && !isOver && shown === null
  const { data, isSuccess, fetchStatus } = useQuery({
    queryKey: RECAP_KEY,
    queryFn: readRecap,
    enabled: isAwaited,
    staleTime: 0,
    refetchOnWindowFocus: 'always',
  })
  useOpenedAgain(() => setIsOver(false))
  if (isAwaited && isSuccess && fetchStatus === 'idle') {
    const latest = latestOf(data.recap)
    if (latest !== null && latest !== closed) setShown(data)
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
    setIsOver(true)
  }
  return { shown, uncap, close }
}
