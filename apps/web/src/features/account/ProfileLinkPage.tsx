import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useParams } from 'react-router'
import { photoOf } from '@/features/beers/beerPhotos'
import type { PublicProfile } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { Badge } from '@/shared/components/Badge/Badge'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamBank } from '@/shared/components/Foam/FoamBank'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Rays } from '@/shared/components/Rays/Rays'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StickerTitle } from '@/shared/components/StickerTitle/StickerTitle'
import { initialOf } from '@/shared/domain/member'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { readPublicProfile } from './accountApi'
import { readInvitation } from './invitation'
import { keepInviter } from './inviter'
import styles from './ProfileLinkPage.module.css'
import { SignInPanel } from './SignInPanel'

const BEERS = [
  { color: 'white', photo: photoOf({ name: 'La Factice Blanche', format: 'bottle33' }) },
  { color: 'blonde', photo: photoOf({ name: 'Postiche', format: 'can50' }) },
  { color: 'amber', photo: photoOf({ name: 'La Factice Ambrée', format: 'bottle33' }) },
] as const

const isUnknown = (error: Error | null) =>
  error instanceof ApiError && error.code === 'unknownMember'

function UnknownMember() {
  const texts = useTexts()
  return (
    <main className={styles.unknown}>
      <MessageScreen
        title={texts.profile.missing}
        description={texts.profile.missingText}
        picture={<MissingFrame />}
      >
        <ButtonLink to={PATHS.home}>{texts.notFound.action}</ButtonLink>
      </MessageScreen>
    </main>
  )
}

function Inviter({ profile }: { readonly profile: PublicProfile }) {
  const { profileLink } = useTexts()
  const { username, badgeColor, tier } = profile
  useEffect(() => keepInviter(username), [username])
  return (
    <>
      <div className={styles.badge}>
        <Badge color={badgeColor} tier={tier}>
          {initialOf(username)}
        </Badge>
      </div>
      <StickerTitle size="lg">{profileLink.title(username)}</StickerTitle>
    </>
  )
}

function NobodyYet({ failed }: { readonly failed: boolean }) {
  const { common } = useTexts()
  return failed ? (
    <StickerTitle size="xl">{common.appName}</StickerTitle>
  ) : (
    <Spinner size="lg" ariaLabel={common.loading} />
  )
}

export function ProfileLinkPage() {
  const { home, profileLink } = useTexts()
  const { username = '' } = useParams()
  const { data: profile, error } = useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => readPublicProfile(username),
  })
  if (isUnknown(error)) return <UnknownMember />

  return (
    <main className={styles.screen}>
      <Rays />
      <div className={styles.stage}>
        {profile ? <Inviter profile={profile} /> : <NobodyYet failed={error !== null} />}
        <div className={styles.beers}>
          {BEERS.map(({ color, photo }) => (
            <CrimpedFrame key={color} shape="portrait" beerColor={color} photo={photo} cutOut />
          ))}
        </div>
        <div className={styles.foam}>
          <FoamBank />
        </div>
      </div>
      <SignInPanel>
        {profile && profile.beerCount > 0 && <h2>{profileLink.beers(profile.beerCount)}</h2>}
        <p>{profileLink.text}</p>
        {readInvitation() === null && (
          <p>{profile ? profileLink.needsInvitation(profile.username) : home.betaText}</p>
        )}
      </SignInPanel>
    </main>
  )
}
