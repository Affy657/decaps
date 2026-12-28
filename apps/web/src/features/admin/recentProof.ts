import { createContext, useContext } from 'react'
import { ApiError } from '@/shared/api/errors'

type AskForCode = () => Promise<boolean>

export const AskForCodeContext = createContext<AskForCode>(() => Promise.resolve(false))

export const isProofMissing = (error: unknown) =>
  error instanceof ApiError && error.code === 'secondCheckNeeded'

export function useWithRecentProof() {
  const askForCode = useContext(AskForCodeContext)
  return <Facts, Answer>(change: (facts: Facts) => Promise<Answer>) =>
    async (facts: Facts): Promise<Answer> => {
      try {
        return await change(facts)
      } catch (error) {
        if (!isProofMissing(error) || !(await askForCode())) throw error
        return change(facts)
      }
    }
}
