import { useMutation, useQueryClient } from '@tanstack/react-query'
import { EXTRAS_KEY } from '@/features/extras/useExtras'
import type { AdditionAnswer } from '@/shared/api/client'
import { addBeer, addExtra, type Addition, type UnknownExtra } from './additionApi'

const add = (sent: Addition | UnknownExtra) => ('beer' in sent ? addBeer(sent) : addExtra(sent))

export function useAddBeer(onSaved: (answer: AdditionAnswer) => void) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: add,
    onSuccess: (answer) => {
      if (answer.outcome === 'notABeer') {
        void queryClient.invalidateQueries({ queryKey: EXTRAS_KEY })
      }
      onSaved(answer)
    },
  })
}
