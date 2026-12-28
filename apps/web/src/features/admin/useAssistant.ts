import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type Assistant, type AssistantRequest } from '@/shared/api/client'
import { leaveFor } from '@/shared/leaveFor'
import { useWithRecentProof } from './recentProof'

const ASSISTANT_KEY = ['admin', 'assistant']

async function readAssistant(pages: number): Promise<Assistant> {
  return dataOf(await apiClient.GET('/admin/assistant', { params: { query: { pages } } }))
}

async function closeAssistant(): Promise<void> {
  checkAnswer(await apiClient.DELETE('/admin/assistant'))
}

async function approveAssistant(body: AssistantRequest): Promise<string> {
  const { address } = dataOf(await apiClient.POST('/admin/assistant/authorizations', { body }))
  return address
}

async function undoFact(fact: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/admin/assistant/facts/{fact}', { params: { path: { fact } } }),
  )
}

export function useAssistant(pages: number) {
  return useQuery({
    queryKey: [...ASSISTANT_KEY, pages],
    queryFn: () => readAssistant(pages),
    placeholderData: keepPreviousData,
  })
}

export function useCloseAssistant() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: closeAssistant,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ASSISTANT_KEY }),
  })
}

export function useUndoFact(fact: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: () => undoFact(fact),
    onSuccess: () => {
      void queryClient.invalidateQueries()
    },
  })
}

export function useApproveAssistant() {
  const withRecentProof = useWithRecentProof()
  return useMutation({
    networkMode: 'always',
    mutationFn: withRecentProof(approveAssistant),
    onSuccess: leaveFor,
  })
}
