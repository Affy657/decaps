import { replace, type LoaderFunctionArgs } from 'react-router'
import { PATHS } from '@/shared/paths'
import { keep, readKept } from '@/shared/storage'

const INVITATION = 'invitation'

const isEmpty = (code: string) => code.trim() === ''

export function readInvitation(): string | null {
  const code = readKept(INVITATION)
  return code === null || isEmpty(code) ? null : code
}

export function receiveInvitation({ request }: LoaderFunctionArgs) {
  const code = new URL(request.url).searchParams.get(INVITATION)
  if (code === null) return null
  if (!isEmpty(code)) keep(INVITATION, code)
  return replace(PATHS.home)
}
