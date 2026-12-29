import { useState } from 'react'
import { BadgeChoice } from '@/features/account/BadgeChoice'
import { Problem } from '@/features/account/Problem'
import { ProfileFormScreen } from '@/features/account/ProfileFormScreen'
import { useEditProfile, useProfile } from '@/features/account/useProfile'
import { isAboutUsername } from '@/features/account/usernameProblem'
import { UsernameField } from '@/features/account/UsernameField'
import { useCollection } from '@/features/collection/useCollection'
import type { Profile } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { DescriptionField } from './DescriptionField'
import { PhotoSetting } from './PhotoSetting'
import { UnsavedChanges } from './UnsavedChanges'
import { useUnsavedChanges } from './useUnsavedChanges'

type EditedProfile = Pick<Profile, 'username' | 'badgeColor' | 'description'>

function ProfileForm({ profile }: { readonly profile: Profile }) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const edition = useEditProfile()
  const { collection } = useCollection()
  const [changes, setChanges] = useState<Partial<EditedProfile>>({})
  const { username, badgeColor, description } = { ...profile, ...changes }
  const change = (changed: Partial<EditedProfile>) =>
    setChanges((last) => ({ ...last, ...changed }))

  const edited = { username: username.trim(), badgeColor, description: description.trim() }
  const { blocker, markSaved } = useUnsavedChanges(
    edited.username !== profile.username ||
      edited.badgeColor !== profile.badgeColor ||
      edited.description !== profile.description,
  )

  const save = () => {
    if (edition.isPending) return
    const { username: chosen } = edited
    edition.mutate(
      { ...edited, username: chosen === profile.username ? null : chosen },
      {
        onSuccess: () => {
          markSaved()
          goBack()
        },
      },
    )
  }

  return (
    <>
      <ProfileFormScreen
        title={texts.editProfile.title}
        username={username}
        badgeColor={badgeColor}
        tier={collection?.progress.tier}
        photo={profile.photo}
        photoSetting={<PhotoSetting hasPhoto={profile.photo !== null} />}
        onBack={goBack}
        onSubmit={save}
      >
        <UsernameField
          value={username}
          error={edition.error}
          onChange={(typed) => change({ username: typed })}
        />
        <BadgeChoice value={badgeColor} onChange={(chosen) => change({ badgeColor: chosen })} />
        <DescriptionField
          value={description}
          onChange={(typed) => change({ description: typed })}
        />
        <Problem error={isAboutUsername(edition.error) ? null : edition.error} />
        <Button type="submit" fullWidth loading={edition.isPending}>
          {texts.editProfile.save}
        </Button>
      </ProfileFormScreen>
      <UnsavedChanges blocker={blocker} />
    </>
  )
}

export function EditProfilePage() {
  const { data: profile } = useProfile()
  return profile ? <ProfileForm profile={profile} /> : null
}
