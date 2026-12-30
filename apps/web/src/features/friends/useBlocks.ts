import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { forgetReadBeers } from '@/features/collection/useBeer'
import { forgetRecipients } from '@/features/collection/useSending'
import { forgetNotifications } from '@/features/notifications/useReceivedNotifications'
import type { MemberSummary } from '@/shared/api/client'
import { FRIENDS_KEY } from '@/shared/api/friendKeys'
import { vibrate } from '@/shared/feedback/vibrations'
import { blockMember, readBlockedMembers, unblockMember } from './friendsApi'

const BLOCKED_KEY = ['blocked-members']

async function forgetFriends(queryClient: QueryClient): Promise<void> {
  await queryClient.cancelQueries({ queryKey: FRIENDS_KEY })
  queryClient.removeQueries({ queryKey: FRIENDS_KEY, type: 'inactive' })
  forgetReadBeers(queryClient)
  forgetRecipients(queryClient)
  forgetNotifications(queryClient)
}

export function useBlockedMembers() {
  return useQuery({ queryKey: BLOCKED_KEY, queryFn: readBlockedMembers })
}

export function useBlockMember(username: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: () => blockMember(username),
    onSuccess: async () => {
      vibrate('removed')
      queryClient.removeQueries({ queryKey: BLOCKED_KEY })
      await forgetFriends(queryClient)
      void queryClient.refetchQueries({ queryKey: FRIENDS_KEY })
    },
  })
}

export function useUnblockMember(username: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: () => unblockMember(username),
    onSuccess: async () => {
      vibrate('tap')
      await forgetFriends(queryClient)
      await queryClient.cancelQueries({ queryKey: BLOCKED_KEY })
      queryClient.setQueryData<readonly MemberSummary[]>(BLOCKED_KEY, (members) =>
        members?.filter((member) => member.username !== username),
      )
    },
  })
}
