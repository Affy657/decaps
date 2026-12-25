import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type MemberLanguage,
  type NewProfile,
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

export async function sendCode(
  email: string,
  language: MemberLanguage,
  invitation: string | null,
): Promise<boolean> {
  const answer = await apiClient.POST('/auth/codes', { body: { email, language, invitation } })
  checkAnswer(answer)
  return answer.data?.membersOnly ?? false
}

export async function openSession(email: string, code: string): Promise<boolean> {
  const { profileNeeded } = dataOf(
    await apiClient.POST('/auth/sessions', { body: { email, code } }),
  )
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
