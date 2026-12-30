import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PASSKEYS_KEY } from '@/features/account/useCreatePasskey'
import { forgetPasskey } from '@/features/account/passkeys'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type Passkey } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'

const NOT_FOUND = 404

async function readPasskeys(): Promise<Passkey[]> {
  return dataOf(await apiClient.GET('/me/passkeys'))
}

async function deletePasskey({ id, credential }: Passkey): Promise<void> {
  const answer = await apiClient.DELETE('/me/passkeys/{passkey}', {
    params: { path: { passkey: id } },
  })
  if (answer.response.status !== NOT_FOUND) checkAnswer(answer)
  await forgetPasskey(credential)
}

export function usePasskeys() {
  return useQuery({ queryKey: PASSKEYS_KEY, queryFn: readPasskeys })
}

export function useDeletePasskey() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: deletePasskey,
    onSuccess: async (_, deleted) => {
      vibrate('removed')
      await queryClient.cancelQueries({ queryKey: PASSKEYS_KEY })
      queryClient.setQueryData<Passkey[]>(PASSKEYS_KEY, (passkeys) =>
        passkeys?.filter(({ id }) => id !== deleted.id),
      )
    },
  })
}
