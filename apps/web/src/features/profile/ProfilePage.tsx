import { Pencil, Settings2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { useProfile } from '@/features/account/useProfile'
import type { Collection } from '@/features/collection/collectedBeer'
import { useCollection } from '@/features/collection/useCollection'
import { OutageScreen } from '@/features/outage/OutageScreen'
import type { Profile } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { EmptyProfile } from './EmptyProfile'
import { LoadingProfile } from './LoadingProfile'
import { MyLevel } from './MyLevel'
import { MyStatistics } from './MyStatistics'
import styles from './ProfilePage.module.css'
import { ShareProfile } from './ShareProfile'

type ProfileScreenProps = {
  readonly profile: Profile
  readonly loading: boolean
  readonly collection: Collection | undefined
  readonly children: ReactNode
}

type IntroductionProps = Pick<ProfileScreenProps, 'profile' | 'collection'>

function Introduction({ profile, collection }: IntroductionProps) {
  const texts = useTexts()
  return (
    <div className={styles.introduction}>
      <div className={styles.words}>
        {profile.description !== '' && <p>{profile.description}</p>}
        <p>{texts.profile.memberSince(new Date(profile.memberSince))}</p>
      </div>
      {collection !== undefined && <MyLevel {...collection} />}
    </div>
  )
}

function ProfileScreen({ profile, loading, collection, children }: ProfileScreenProps) {
  const texts = useTexts()
  const navigate = useNavigate()
  return (
    <main className={styles.page}>
      <div className={styles.bubbles}>
        <Bubbles moving />
      </div>
      <PageHeader
        title={profile.username}
        action={
          <IconButton
            icon={Pencil}
            ariaLabel={texts.profile.edit}
            onClick={() => void navigate(PATHS.editProfile)}
          />
        }
        subtitle={
          loading ? (
            <output>{texts.profile.loading}</output>
          ) : (
            <Introduction profile={profile} collection={collection} />
          )
        }
      >
        <ShareProfile username={profile.username} />
        <IconButton
          icon={Settings2}
          ariaLabel={texts.settings.title}
          variant="highlighted"
          onClick={() => void navigate(PATHS.settings)}
        />
      </PageHeader>
      <div className={styles.content}>{children}</div>
    </main>
  )
}

export function ProfilePage() {
  const { data: profile } = useProfile()
  const { collection, problem, retry } = useCollection()
  if (!profile) return null

  const content = () => {
    if (collection !== undefined) {
      return collection.beers.length === 0 ? (
        <EmptyProfile profile={profile} />
      ) : (
        <MyStatistics collection={collection} />
      )
    }
    return problem === null ? (
      <LoadingProfile />
    ) : (
      <OutageScreen problem={problem} onRetry={retry} />
    )
  }

  return (
    <ProfileScreen
      profile={profile}
      loading={collection === undefined && problem === null}
      collection={collection}
    >
      {content()}
    </ProfileScreen>
  )
}
