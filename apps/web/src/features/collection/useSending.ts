import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type Recipient, type Sending, type SentWord } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'

export const SENT_WORDS: readonly SentWord[] = ['yourKind', 'loved', 'knowIt', 'lookAtTheLabel']
const FIRST_WORD = 'yourKind'
const NOBODY: readonly string[] = []

const RECIPIENTS_KEY = ['recipients']
const recipientsKey = (beer: string) => [...RECIPIENTS_KEY, beer]

async function readRecipients(beer: string): Promise<readonly Recipient[]> {
  return dataOf(
    await apiClient.GET('/me/collection/{beer}/recipients', { params: { path: { beer } } }),
  )
}

async function sendBeer(beer: string, sending: Sending): Promise<void> {
  checkAnswer(
    await apiClient.POST('/me/collection/{beer}/recipients', {
      params: { path: { beer } },
      body: sending,
    }),
  )
}

export const forgetRecipients = (queryClient: QueryClient) =>
  queryClient.removeQueries({ queryKey: RECIPIENTS_KEY })

export function useRecipients(beer: string, isOpen: boolean) {
  return useQuery({
    queryKey: recipientsKey(beer),
    queryFn: () => readRecipients(beer),
    enabled: isOpen,
  })
}

export function useSending(beer: string, recipients: readonly Recipient[] = []) {
  const queryClient = useQueryClient()
  const [ticked, setTicked] = useState(NOBODY)
  const [word, setWord] = useState<SentWord>(FIRST_WORD)
  const [isNobodyChosen, setIsNobodyChosen] = useState(false)
  const { mutate, reset, isPending, isSuccess, error, variables } = useMutation({
    networkMode: 'always',
    mutationFn: (sending: Sending) => sendBeer(beer, sending),
    onSuccess: () => {
      vibrate('success')
      setTicked(NOBODY)
    },
    onError: () => vibrate('refused'),
    onSettled: () => queryClient.invalidateQueries({ queryKey: recipientsKey(beer) }),
  })
  const available = recipients
    .filter(({ hasBeer, isSent }) => !hasBeer && !isSent)
    .map(({ username }) => username)
  const chosen = available.filter((username) => ticked.includes(username))
  const forgetAnswer = () => {
    setIsNobodyChosen(false)
    reset()
  }

  return {
    word,
    chosen,
    error,
    isNobodyChosen,
    isSending: isPending,
    canSend: available.length > 0,
    sentCount: isSuccess ? variables.recipients.length : 0,
    chooseWord: setWord,
    toggle: (username: string) => {
      if (isPending) return
      forgetAnswer()
      setTicked(
        chosen.includes(username)
          ? chosen.filter((other) => other !== username)
          : [...chosen, username],
      )
    },
    send: () => {
      if (chosen.length === 0) setIsNobodyChosen(true)
      else mutate({ recipients: chosen, word })
    },
    startAfresh: () => {
      forgetAnswer()
      setTicked(NOBODY)
      setWord(FIRST_WORD)
    },
  }
}
