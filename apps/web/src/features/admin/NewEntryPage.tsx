import { useReducer } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { entryPath } from './adminPaths'
import { NewEntryForm } from './NewEntryForm'
import { useEntry } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type CreatedProps = { readonly onCreated: (beer: string) => void }

type SplitProps = CreatedProps & {
  readonly gtin: string
  readonly beer: string
}

function SplitEntry({ gtin, beer, onCreated }: SplitProps) {
  return (
    <Loaded query={useEntry(beer)} loading={<LoadingMembers />}>
      {({ brand }) => <NewBeer brand={brand ?? ''} moved={gtin} onCreated={onCreated} />}
    </Loaded>
  )
}

type NewBeerProps = CreatedProps & {
  readonly brand: string
  readonly moved: string | null
}

function NewBeer({ onCreated, ...start }: NewBeerProps) {
  const [id] = useReducer(
    (kept: string) => kept,
    null,
    () => crypto.randomUUID(),
  )
  return (
    <FoamPanel>
      <NewEntryForm {...start} id={id} onCreated={() => onCreated(id)} />
    </FoamPanel>
  )
}

export function NewEntryPage() {
  const admin = useAdminTexts()
  const navigate = useNavigate()
  const [address] = useSearchParams()
  const gtin = address.get('code')
  const beer = address.get('beer')
  const open = (created: string) => void navigate(entryPath(created), { replace: true })
  return (
    <Screen title={admin.addBeer} onBack={useGoBack(PATHS.catalog)}>
      {gtin === null || beer === null ? (
        <NewBeer brand="" moved={null} onCreated={open} />
      ) : (
        <SplitEntry gtin={gtin} beer={beer} onCreated={open} />
      )}
    </Screen>
  )
}
