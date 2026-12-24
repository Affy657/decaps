import { keep, readKept } from '@/shared/storage'

const INVITATION = 'invitation'

export const readInvitation = () => readKept(INVITATION)

export const keepInvitation = (code: string) => keep(INVITATION, code)
