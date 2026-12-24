import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import type { NewProfile, Profile } from '@/shared/api/client'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { closeSession, createProfile, deleteAccount, readProfile } from './accountApi'
import { forgetSignUp } from './signUp'

function forgetLastMember(queryClient: QueryClient): void {
  queryClient.getMutationCache().clear()
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== PROFILE_KEY[0] })
}

export function useProfile() {
  return useQuery({ queryKey: PROFILE_KEY, queryFn: readProfile, staleTime: Infinity })
}

export function useWelcomeMember() {
  const queryClient = useQueryClient()
  return () => {
    forgetLastMember(queryClient)
    return queryClient.invalidateQueries({ queryKey: PROFILE_KEY, refetchType: 'all' })
  }
}

export function useCreateProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: (profile: NewProfile) => createProfile(profile),
    onSuccess: (profile) => {
      forgetSignUp()
      forgetLastMember(queryClient)
      queryClient.setQueryData<Profile | null>(PROFILE_KEY, profile)
    },
  })
}

function useLeave(leave: () => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: leave,
    onSuccess: () => {
      forgetLastMember(queryClient)
      queryClient.setQueryData<Profile | null>(PROFILE_KEY, null)
    },
  })
}

export const useSignOut = () => useLeave(closeSession)

export const useDeleteAccount = () => useLeave(deleteAccount)
