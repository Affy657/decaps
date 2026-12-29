import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type ProposedKey, type SecondCheck } from '@/shared/api/client'
import { SECOND_CHECK_KEY } from '@/shared/api/queryClient'
import { useWithRecentProof } from './recentProof'

async function readSecondCheck(): Promise<SecondCheck> {
  return dataOf(await apiClient.GET('/admin/second-check'))
}

async function passSecondCheck(code: string): Promise<void> {
  checkAnswer(await apiClient.POST('/admin/second-check/proofs', { body: { code } }))
}

async function proposeKey(): Promise<ProposedKey> {
  return dataOf(await apiClient.POST('/admin/second-check/key'))
}

async function confirmKey(code: string): Promise<readonly string[]> {
  const { codes } = dataOf(await apiClient.PUT('/admin/second-check/key', { body: { code } }))
  return codes
}

export function useSecondCheck() {
  return useQuery({ queryKey: SECOND_CHECK_KEY, queryFn: readSecondCheck })
}

export function useRefreshSecondCheck() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: SECOND_CHECK_KEY })
}

export function usePassSecondCheck() {
  const refresh = useRefreshSecondCheck()
  return useMutation({ networkMode: 'always', mutationFn: passSecondCheck, onSuccess: refresh })
}

export function useProposeKey() {
  const withRecentProof = useWithRecentProof()
  return useMutation({ networkMode: 'always', gcTime: 0, mutationFn: withRecentProof(proposeKey) })
}

export function useConfirmKey() {
  const withRecentProof = useWithRecentProof()
  return useMutation({ networkMode: 'always', gcTime: 0, mutationFn: withRecentProof(confirmKey) })
}
