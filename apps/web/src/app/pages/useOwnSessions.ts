import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type OwnSession } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'

const OWN_SESSIONS_KEY = ['own-sessions']
const NOT_FOUND = 404

async function readOwnSessions(): Promise<OwnSession[]> {
  return dataOf(await apiClient.GET('/me/sessions'))
}

async function closeOwnSession(session: string): Promise<void> {
  const answer = await apiClient.DELETE('/me/sessions/{session}', { params: { path: { session } } })
  if (answer.response.status !== NOT_FOUND) checkAnswer(answer)
}

export function useOwnSessions() {
  return useQuery({ queryKey: OWN_SESSIONS_KEY, queryFn: readOwnSessions })
}

export function useCloseOwnSession() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: closeOwnSession,
    onSuccess: (_, closed) => {
      vibrate('removed')
      queryClient.setQueryData<OwnSession[]>(OWN_SESSIONS_KEY, (sessions) =>
        sessions?.filter(({ id }) => id !== closed),
      )
      void queryClient.invalidateQueries({ queryKey: OWN_SESSIONS_KEY })
    },
  })
}
