import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query'
import type { NewProfile, Profile, ProfileChanges } from '@/shared/api/client'
import { forgetCopies, keepCopy, startingFromCopy } from '@/shared/api/copies'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { forgetComparedPrices } from '@/shared/comparedPrices'
import { forgetDrinkLog } from '@/shared/drinkLog'
import { forgetRecentBeers } from '@/shared/recentBeers'
import { forgetShownNumbers } from '@/shared/shownNumbers'
import { forgetStrikes } from '@/shared/strikesKnown'
import { expectWelcomeTour, forgetWelcomeTour } from '@/shared/welcomeTour'
import {
  closeSession,
  createProfile,
  deleteAccount,
  editProfile,
  readProfile,
  removePhoto,
  replacePhoto,
} from './accountApi'
import { isProfile } from './copiedProfile'
import { leaveNotifications } from './deviceNotifications'
import { forgetAnyKnownPasskey } from './knownPasskey'
import { expectPasskeyOffer } from './passkeyOffer'
import { forgetSignUp } from './signUp'
import { squarePhoto } from './squarePhoto'

function forgetLastMember(queryClient: QueryClient): void {
  forgetDrinkLog()
  forgetRecentBeers()
  forgetComparedPrices()
  forgetStrikes()
  forgetShownNumbers()
  forgetWelcomeTour()
  forgetCopies()
  queryClient.getMutationCache().clear()
  queryClient.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== PROFILE_KEY[0] })
}

const isSuspended = (profile: Profile | null | undefined) => typeof profile?.deletionAt === 'string'

const PROFILE_QUERY = queryOptions({
  queryKey: PROFILE_KEY,
  queryFn: readProfile,
  ...startingFromCopy<Profile | null>('profile', isProfile, Infinity),
  refetchOnWindowFocus: ({ state }) => (isSuspended(state.data) ? 'always' : false),
})

export const useProfile = () => useQuery(PROFILE_QUERY)

export const useKnownProfile = () => useQuery({ ...PROFILE_QUERY, enabled: false }).data ?? null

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
      expectPasskeyOffer()
      forgetLastMember(queryClient)
      expectWelcomeTour()
      showProfile(queryClient, profile)
    },
  })
}

function showProfile(queryClient: QueryClient, profile: Profile): void {
  queryClient.setQueryData<Profile | null>(PROFILE_KEY, profile)
  keepCopy('profile', profile)
}

function useShowProfile() {
  const queryClient = useQueryClient()
  return (change: (profile: Profile) => Profile) => {
    const profile = queryClient.getQueryData<Profile | null>(PROFILE_KEY)
    if (profile) showProfile(queryClient, change(profile))
    return queryClient.invalidateQueries({
      predicate: ({ queryKey }) => queryKey[0] !== PROFILE_KEY[0],
      refetchType: 'none',
    })
  }
}

export function useEditProfile() {
  const show = useShowProfile()
  return useMutation({
    networkMode: 'always',
    mutationFn: (changes: ProfileChanges) => editProfile(changes),
    onSuccess: (edited) => show(() => edited),
  })
}

export function useReplacePhoto() {
  const show = useShowProfile()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (picture: Blob) => replacePhoto(await squarePhoto(picture)),
    onSuccess: (edited) => show(() => edited),
  })
}

export function useRemovePhoto() {
  const show = useShowProfile()
  return useMutation({
    networkMode: 'always',
    mutationFn: removePhoto,
    onSuccess: () => show((profile) => ({ ...profile, photo: null })),
  })
}

function useLeave(leave: () => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: leave,
    onSuccess: async () => {
      await leaveNotifications()
      forgetLastMember(queryClient)
      queryClient.setQueryData<Profile | null>(PROFILE_KEY, null)
    },
  })
}

export const useSignOut = () => useLeave(closeSession)

export const useDeleteAccount = () =>
  useLeave(async () => {
    await deleteAccount()
    forgetAnyKnownPasskey()
  })
