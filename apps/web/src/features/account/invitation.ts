import { replace, type LoaderFunctionArgs } from 'react-router'
import { PATHS } from '@/shared/paths'
import { keep, readKept } from '@/shared/storage'

const INVITATION = 'invitation'

export const readInvitation = () => readKept(INVITATION)

export function receiveInvitation({ request }: LoaderFunctionArgs) {
  const code = new URL(request.url).searchParams.get(INVITATION)
  if (code === null) return null
  keep(INVITATION, code)
  return replace(PATHS.home)
}
