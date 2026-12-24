import { useMutation } from '@tanstack/react-query'
import type { AdditionAnswer } from '@/shared/api/client'
import { addBeer } from './additionApi'

export function useAddBeer(onSaved: (answer: AdditionAnswer) => void) {
  return useMutation({
    networkMode: 'always',
    mutationFn: addBeer,
    onSuccess: (answer) => onSaved(answer),
  })
}
