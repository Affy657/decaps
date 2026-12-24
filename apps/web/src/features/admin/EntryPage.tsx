import { Merge } from 'lucide-react'
import { useParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { PhotoPicker } from '@/features/identify/PhotoPicker'
import type { WholeEntry } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { mergePath } from './adminPaths'
import { EntryCodes } from './EntryCodes'
import { EntryForm } from './EntryForm'
import { EntryFrame } from './EntryFrame'
import { ReviewFacts } from './ReviewFacts'
import { useEntry, useReplacePhoto } from './useAdmin'

const NOT_FOUND = 404

function EntryPhoto({ entry }: { readonly entry: WholeEntry }) {
  const { admin } = useTexts()
  const replacing = useReplacePhoto(entry.id)
  return (
    <>
      <PhotoPicker
        label={entry.catalogPhoto === null ? admin.addPhoto : admin.changePhoto}
        variant="secondary"
        from="files"
        loading={replacing.isPending}
        onPick={(photo) => replacing.mutate(photo)}
      />
      <Problem error={replacing.error} />
    </>
  )
}

function Entry({ entry }: { readonly entry: WholeEntry }) {
  const { admin } = useTexts()
  const { name, color, catalogPhoto, memberCount, codes } = entry
  return (
    <>
      <ReviewFacts
        picture={
          catalogPhoto === null ? (
            <EntryFrame color={color} />
          ) : (
            <CrimpedFrame
              shape="portrait"
              photo={catalogPhoto.small}
              beerColor={color ?? undefined}
              cutOut
            />
          )
        }
        name={name}
      >
        <p>{admin.entryFacts(memberCount, codes.length)}</p>
      </ReviewFacts>
      <FoamPanel>
        <div className={styles.details}>
          <EntryPhoto entry={entry} />
          <EntryForm entry={entry} />
          <EntryCodes entry={entry} />
          <ButtonLink to={mergePath(entry)} variant="ghost">
            <Merge className={styles.icon} aria-hidden="true" />
            {admin.mergeThis}
          </ButtonLink>
        </div>
      </FoamPanel>
    </>
  )
}

function LeftCatalog() {
  const { admin, beerPage, common } = useTexts()
  return (
    <EmptyPanel
      picture={<Cap>{common.appName}</Cap>}
      title={beerPage.missing}
      text={admin.handledText}
    >
      <ButtonLink to={PATHS.reviews}>{admin.seeReviews}</ButtonLink>
    </EmptyPanel>
  )
}

export function EntryPage() {
  const { admin } = useTexts()
  const { beerId = '' } = useParams()
  const query = useEntry(beerId)
  const hasLeft = query.error instanceof ApiError && query.error.status === NOT_FOUND
  return (
    <Screen title={admin.correctBeer} onBack={useGoBack(PATHS.reviews)}>
      {hasLeft ? (
        <LeftCatalog />
      ) : (
        <Loaded query={query} loading={<LoadingMembers />}>
          {(entry) => <Entry entry={entry} />}
        </Loaded>
      )}
    </Screen>
  )
}
