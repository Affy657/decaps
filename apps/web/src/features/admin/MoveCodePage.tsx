import { ChevronRight, Plus } from 'lucide-react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { Problem } from '@/features/account/Problem'
import { Loaded } from '@/features/friends/Loaded'
import { LoadingMembers } from '@/features/friends/MemberList'
import { Screen } from '@/features/friends/Screen'
import type { CatalogEntry } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AdminPages.module.css'
import { chosenBeer, entryPath, movedCodePath, splitPath } from './adminPaths'
import { ChooseEntry, NoEntry } from './ChooseEntry'
import { PairFrames, PairNames } from './PairOfBeers'
import { shownCode } from './shownCode'
import { SideBySide } from './SideBySide'
import { useChosenEntries, useMoveCode, type ChosenBeer } from './useAdmin'
import { useAdminTexts } from './useAdminTexts'

type MovedCode = {
  readonly gtin: string
  readonly beer: ChosenBeer
}

type ConfirmMoveProps = {
  readonly gtin: string
  readonly from: CatalogEntry
  readonly to: CatalogEntry
}

function ConfirmMove({ gtin, from, to }: ConfirmMoveProps) {
  const { identify } = useTexts()
  const admin = useAdminTexts()
  const navigate = useNavigate()
  const move = useMoveCode(gtin)
  const confirm = () =>
    move.mutate(to.id, { onSuccess: () => void navigate(entryPath(to.id), { replace: true }) })
  return (
    <SideBySide
      facts={
        <PairFrames
          left={{ beer: from, tone: 'bad', tag: admin.before }}
          right={{ beer: to, tone: 'good', tag: admin.after }}
          direction={ChevronRight}
        />
      }
    >
      <FoamPanel>
        <div className={styles.details}>
          <PairNames left={from} right={to} />
          <Card>
            <p className={styles.text}>{identify.code(shownCode(gtin))}</p>
            <p>{admin.moveText}</p>
          </Card>
          <Problem error={move.error} />
          <Button fullWidth loading={move.isPending} onClick={confirm}>
            {admin.moveCode}
          </Button>
        </div>
      </FoamPanel>
    </SideBySide>
  )
}

function BothChosen({ gtin, beer, other }: MovedCode & { readonly other: ChosenBeer }) {
  return (
    <Loaded query={useChosenEntries([beer, other])} loading={<LoadingMembers />}>
      {([from, to]) =>
        from === undefined || to === undefined ? (
          <NoEntry />
        ) : (
          <ConfirmMove gtin={gtin} from={from} to={to} />
        )
      }
    </Loaded>
  )
}

function ChooseReceiver({ gtin, beer }: MovedCode) {
  const { identify } = useTexts()
  const admin = useAdminTexts()
  return (
    <>
      <p className={styles.hint}>{identify.code(shownCode(gtin))}</p>
      <ChooseEntry except={beer.id} pathOf={(entry) => movedCodePath(gtin, beer, entry)} />
      <div className={styles.actions}>
        <ButtonLink to={splitPath(gtin, beer)} variant="secondary">
          <Plus className={styles.icon} aria-hidden="true" />
          {admin.createOther}
        </ButtonLink>
      </div>
    </>
  )
}

function MovedCodeOf({ gtin }: Pick<MovedCode, 'gtin'>) {
  const [address] = useSearchParams()
  const beer = chosenBeer(address.get('beer'), address.get('name'))
  const other = chosenBeer(address.get('other'), address.get('otherName'))
  if (beer === null) return <NoEntry />
  return other === null ? (
    <ChooseReceiver gtin={gtin} beer={beer} />
  ) : (
    <BothChosen gtin={gtin} beer={beer} other={other} />
  )
}

export function MoveCodePage() {
  const admin = useAdminTexts()
  const { gtin = '' } = useParams()
  return (
    <Screen title={admin.moveCode} onBack={useGoBack(PATHS.catalog)}>
      <MovedCodeOf gtin={gtin} />
    </Screen>
  )
}
