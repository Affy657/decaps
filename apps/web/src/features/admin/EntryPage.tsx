import { Merge, Trash2 } from 'lucide-react'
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
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { BEER_FORMATS, type BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { mergePath } from './adminPaths'
import { ConfirmedAction } from './ConfirmedAction'
import { EntryCodes } from './EntryCodes'
import { EntryForm } from './EntryForm'
import { EntryFrame } from '@/features/beers/EntryFrame'
import { EntryInfo } from './EntryInfo'
import { ReviewFacts } from './ReviewFacts'
import { SideBySide } from './SideBySide'
import { useDeleteBeer, useEntry, useReplacePhoto } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'
import { useFormatName } from './useFormatName'

const NOT_FOUND = 404

type EntryPhotoProps = {
  readonly entry: WholeEntry
  readonly format: BeerFormat
}

function EntryPhoto({ entry, format }: EntryPhotoProps) {
  const admin = useAdminTexts()
  const formatName = useFormatName()
  const replacing = useReplacePhoto(entry.id, format)
  const isPhotographed = entry.catalogPhotos.some((photo) => photo.format === format)
  const labelOf = isPhotographed ? admin.changePhoto : admin.addPhoto
  return (
    <>
      <PhotoPicker
        label={labelOf(formatName(format))}
        variant="secondary"
        from="files"
        loading={replacing.isPending}
        onPick={(photo) => replacing.mutate(photo)}
      />
      <Problem error={replacing.error} />
    </>
  )
}

function formatsOf({ codes, catalogPhotos }: WholeEntry): readonly BeerFormat[] {
  const formats = new Set([...codes, ...catalogPhotos].map(({ format }) => format))
  return BEER_FORMATS.filter((format) => formats.has(format))
}

type EntryProps = {
  readonly entry: WholeEntry
  readonly onDeleted: () => void
}

function DeleteEntry({ entry, onDeleted }: EntryProps) {
  const { deleteBeer } = useAdminTexts()
  const deletion = useDeleteBeer(entry.id)
  return (
    <ConfirmedAction
      texts={{ ...deleteBeer, text: deleteBeer.text(entry.memberCount) }}
      change={deletion}
      variant="ghostDanger"
      icon={<Trash2 className={styles.icon} aria-hidden="true" />}
      onConfirm={() => deletion.mutate(undefined, { onSuccess: onDeleted })}
    />
  )
}

function Entry({ entry, onDeleted }: EntryProps) {
  const admin = useAdminTexts()
  const { name, memberCount, codes } = entry
  return (
    <SideBySide
      facts={
        <ReviewFacts picture={<EntryFrame beer={entry} />} name={name}>
          <p>{admin.entryFacts(memberCount, codes.length)}</p>
        </ReviewFacts>
      }
    >
      <FoamPanel>
        <div className={styles.details}>
          {formatsOf(entry).map((format) => (
            <EntryPhoto key={format} entry={entry} format={format} />
          ))}
          <EntryForm entry={entry} />
          <EntryInfo entry={entry} />
          <EntryCodes entry={entry} />
          <ButtonLink to={mergePath(entry)} variant="ghost">
            <Merge className={styles.icon} aria-hidden="true" />
            {admin.mergeThis}
          </ButtonLink>
          <DeleteEntry entry={entry} onDeleted={onDeleted} />
        </div>
      </FoamPanel>
    </SideBySide>
  )
}

function LeftCatalog() {
  const { beerPage, common } = useTexts()
  const admin = useAdminTexts()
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
  const admin = useAdminTexts()
  const { beerId = '' } = useParams()
  const query = useEntry(beerId)
  const goBack = useGoBack(PATHS.reviews)
  const hasLeft = query.error instanceof ApiError && query.error.status === NOT_FOUND
  return (
    <Screen title={admin.correctBeer} onBack={goBack}>
      {hasLeft ? (
        <LeftCatalog />
      ) : (
        <Loaded query={query} loading={<LoadingMembers />}>
          {(entry) => <Entry entry={entry} onDeleted={goBack} />}
        </Loaded>
      )}
    </Screen>
  )
}
