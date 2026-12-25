import { useMutation } from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient, type Feedback } from '@/shared/api/client'

export function useSendFeedback() {
  return useMutation({
    networkMode: 'always',
    mutationFn: async (feedback: Feedback) =>
      checkAnswer(await apiClient.POST('/me/feedback', { body: feedback })),
  })
}
