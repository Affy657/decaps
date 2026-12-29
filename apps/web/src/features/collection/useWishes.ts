import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { changeShown } from '@/shared/api/changeShown'
import { apiClient, type CatalogBeer, type WishedBeer } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'
import { vibrate } from '@/shared/feedback/vibrations'
import { showWished } from './useBeer'

export const WISHES_KEY = ['wishes']

async function readWishes(): Promise<readonly WishedBeer[]> {
  return dataOf(await apiClient.GET('/me/wishes'))
}

async function changeWish(beer: string, isWished: boolean): Promise<void> {
  const request = { params: { path: { beer } } }
  checkAnswer(
    isWished
      ? await apiClient.PUT('/me/wishes/{beer}', request)
      : await apiClient.DELETE('/me/wishes/{beer}', request),
  )
}

export function useWishes() {
  return useQuery({ queryKey: WISHES_KEY, queryFn: readWishes, ...keptOnPhone })
}

export function useToggleWish({ id, isWished }: Pick<CatalogBeer, 'id' | 'isWished'>) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: () => changeWish(id, !isWished),
    onSuccess: async () => {
      vibrate(isWished ? 'tap' : 'success')
      await showWished(queryClient, id, !isWished)
      changeShown<readonly WishedBeer[]>(queryClient, WISHES_KEY, (wishes) =>
        wishes.filter((wish) => wish.id !== id),
      )
      void queryClient.invalidateQueries({ queryKey: WISHES_KEY })
    },
    onError: () => vibrate('refused'),
  })
}
