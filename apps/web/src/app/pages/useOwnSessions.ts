import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type OwnSession } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'

const OWN_SESSIONS_KEY = ['own-sessions']
const NOT_FOUND = 404

async function readOwnSessions(): Promise<OwnSession[]> {
  return dataOf(await apiClient.GET('/me/sessions'))
}

export type ClosedSessions = OwnSession | 'others'

async function closeOwnSession(session: string): Promise<void> {
  const answer = await apiClient.DELETE('/me/sessions/{session}', { params: { path: { session } } })
  if (answer.response.status !== NOT_FOUND) checkAnswer(answer)
}

async function closeSessions(closed: ClosedSessions): Promise<void> {
  if (closed === 'others') checkAnswer(await apiClient.DELETE('/me/sessions'))
  else await closeOwnSession(closed.id)
}

const isLeftBy = (closed: ClosedSessions) => (session: OwnSession) =>
  closed === 'others' ? session.isCurrent : session.id !== closed.id

export function useOwnSessions() {
  return useQuery({ queryKey: OWN_SESSIONS_KEY, queryFn: readOwnSessions })
}

export function useCloseSessions() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: closeSessions,
    onSuccess: async (_, closed) => {
      vibrate('removed')
      await queryClient.cancelQueries({ queryKey: OWN_SESSIONS_KEY })
      queryClient.setQueryData<OwnSession[]>(OWN_SESSIONS_KEY, (sessions) =>
        sessions?.filter(isLeftBy(closed)),
      )
    },
  })
}
