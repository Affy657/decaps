import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type MemberLanguage,
  type NewPasskey,
  type NewProfile,
  type PasskeyBody,
  type PasskeySessionBody,
  type Profile,
  type ProfileChanges,
  type PublicProfile,
} from '@/shared/api/client'

const UNAUTHORIZED = 401

function photoForm({ photo }: { readonly photo: Blob }): FormData {
  const form = new FormData()
  form.append('photo', photo)
  return form
}

export async function readProfile(): Promise<Profile | null> {
  const answer = await apiClient.GET('/me')
  return answer.response.status === UNAUTHORIZED ? null : dataOf(answer)
}

export async function readPublicProfile(username: string): Promise<PublicProfile> {
  return dataOf(await apiClient.GET('/profiles/{username}', { params: { path: { username } } }))
}

type CodeRequest = {
  readonly email: string
  readonly language: MemberLanguage
  readonly invitation: string | null
  readonly screen: string
}

export async function sendCode(request: CodeRequest): Promise<boolean> {
  const answer = await apiClient.POST('/auth/codes', { body: request })
  checkAnswer(answer)
  return answer.data?.membersOnly ?? false
}

export type CodeEntry = {
  readonly email: string
  readonly code: string
  readonly screenKey: string | null
}

export async function openSession(entry: CodeEntry): Promise<boolean> {
  const { profileNeeded } = dataOf(await apiClient.POST('/auth/sessions', { body: entry }))
  return profileNeeded
}

export async function openGoogleSession(
  code: string,
  screenKey: string,
  invitation: string | null,
): Promise<boolean> {
  const { profileNeeded } = dataOf(
    await apiClient.POST('/auth/google/sessions', { body: { code, screenKey, invitation } }),
  )
  return profileNeeded
}

export async function startPasskeySignIn(): Promise<string> {
  return dataOf(await apiClient.POST('/auth/passkeys/challenges')).challenge
}

export async function openPasskeySession(signed: PasskeySessionBody): Promise<void> {
  checkAnswer(await apiClient.POST('/auth/passkeys/sessions', { body: signed }))
}

export async function startPasskeyCreation(): Promise<NewPasskey> {
  return dataOf(await apiClient.POST('/me/passkeys/challenges'))
}

export async function keepPasskey(created: PasskeyBody): Promise<void> {
  checkAnswer(await apiClient.POST('/me/passkeys', { body: created }))
}

export async function createProfile(profile: NewProfile): Promise<Profile> {
  return dataOf(await apiClient.POST('/me', { body: profile }))
}

export async function editProfile(changes: ProfileChanges): Promise<Profile> {
  return dataOf(await apiClient.PATCH('/me', { body: changes }))
}

export async function replacePhoto(photo: Blob): Promise<Profile> {
  return dataOf(await apiClient.PUT('/me/photo', { body: { photo }, bodySerializer: photoForm }))
}

export async function removePhoto(): Promise<void> {
  checkAnswer(await apiClient.DELETE('/me/photo'))
}

export async function deleteAccount(): Promise<void> {
  checkAnswer(await apiClient.DELETE('/me'))
}

export async function closeSession(): Promise<void> {
  checkAnswer(await apiClient.DELETE('/auth/sessions'))
}

export async function readMyInvitation(): Promise<string> {
  return dataOf(await apiClient.GET('/me/invitation')).code
}
