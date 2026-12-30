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
import { GhostBadge } from '@/shared/components/Ghosts/GhostBadge'
import { GhostLine } from '@/shared/components/Ghosts/GhostLine'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { MissingFrame } from '@/shared/components/MessageScreen/MissingFrame'
import { MessageScreen } from '@/shared/components/MessageScreen/MessageScreen'
import { Rays } from '@/shared/components/Rays/Rays'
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

function InviterBadge({ profile }: { readonly profile: PublicProfile }) {
  const { username, badgeColor, tier } = profile
  useEffect(() => keepInviter(username), [username])
  return (
    <Badge color={badgeColor} tier={tier}>
      {initialOf(username)}
    </Badge>
  )
}

type InviterProps = {
  readonly username: string
  readonly profile: PublicProfile | undefined
}

function Inviter({ username, profile }: InviterProps) {
  const { profileLink } = useTexts()
  return (
    <>
      <div className={styles.badge}>
        {profile ? (
          <InviterBadge profile={profile} />
        ) : (
          <Ghosts>
            <GhostBadge />
          </Ghosts>
        )}
      </div>
      <StickerTitle size="lg">{profileLink.title(username)}</StickerTitle>
    </>
  )
}

function InviterBeers({ profile }: Pick<InviterProps, 'profile'>) {
  const { profileLink } = useTexts()
  if (profile === undefined) {
    return (
      <div className={styles.waiting} aria-hidden="true">
        <GhostLine length="full" />
      </div>
    )
  }
  if (profile.beerCount === 0) return null
  return <h2>{profileLink.beers(profile.beerCount)}</h2>
}

export function ProfileLinkPage() {
  const { common, home, profileLink } = useTexts()
  const { username: linked = '' } = useParams()
  const { data: profile, error } = useQuery({
    queryKey: ['public-profile', linked],
    queryFn: () => readPublicProfile(linked),
  })
  if (isUnknown(error)) return <UnknownMember />
  const username = profile?.username ?? linked
  const isNamed = profile !== undefined || error === null

  return (
    <main className={styles.screen}>
      <Rays />
      <div className={styles.stage}>
        {isNamed ? (
          <Inviter username={username} profile={profile} />
        ) : (
          <StickerTitle size="xl">{common.appName}</StickerTitle>
        )}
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
        {isNamed && <InviterBeers profile={profile} />}
        <p>{profileLink.text}</p>
        {readInvitation() === null && (
          <p>{isNamed ? profileLink.needsInvitation(username) : home.betaText}</p>
        )}
      </SignInPanel>
    </main>
  )
}
