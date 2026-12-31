import type { Texts } from '../i18n/texts'
import { ApiError, type ApiErrorCode } from './errors'

export abstract class WordedError extends Error {
  abstract textIn(texts: Texts): string
}

export type Problem = 'offline' | 'serverDown' | ApiErrorCode

export function problemOf(error: Error | null, isPaused: boolean): Problem | null {
  if (isPaused) return 'offline'
  if (error === null) return null
  return (error instanceof ApiError ? error.code : null) ?? 'serverDown'
}

export function problemTitle(problem: Problem, texts: Texts): string {
  if (problem === 'offline' || problem === 'serverDown') return texts.scan[problem]
  return texts.errors[problem]
}

export function problemText(error: Error | null, texts: Texts): string | undefined {
  if (error === null) return undefined
  if (error instanceof WordedError) return error.textIn(texts)
  return error instanceof ApiError
    ? texts.errors[error.code ?? 'unexpected']
    : texts.common.unreachable
}
