import { ApiError } from '@/shared/api/errors'
import { problemText } from '@/shared/api/problem'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'

export function useCodeProblem(error: Error | null): string | undefined {
  const texts = useTexts()
  const { secondCheck } = usePageTexts()
  const isWrong = error instanceof ApiError && error.code === 'wrongCode'
  return isWrong ? secondCheck.wrongCode : problemText(error, texts)
}
