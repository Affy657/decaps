import { ApiError } from '@/shared/api/errors'
import type { Texts } from '@/shared/i18n/texts'

export function problemText(error: Error | null, texts: Texts): string | undefined {
  if (error === null) return undefined
  return error instanceof ApiError
    ? texts.errors[error.code ?? 'unexpected']
    : texts.common.unreachable
}
