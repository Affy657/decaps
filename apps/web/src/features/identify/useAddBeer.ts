import { useMutation, useQueryClient } from '@tanstack/react-query'
import { EXTRAS_KEY } from '@/features/extras/useExtras'
import type { AdditionAnswer } from '@/shared/api/client'
import { addBeer, addExtra, type Addition, type UnknownExtra } from './additionApi'

type Sent = (Omit<Addition, 'backPhoto'> | UnknownExtra) & Pick<Addition, 'backPhoto'>

const add = ({ backPhoto, ...sent }: Sent) =>
  'beer' in sent ? addBeer({ ...sent, backPhoto }) : addExtra(sent)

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
