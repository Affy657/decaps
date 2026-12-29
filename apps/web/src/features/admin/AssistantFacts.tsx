import { clsx } from 'clsx'
import { Beer, ExternalLink, Factory } from 'lucide-react'
import { SearchedList } from '@/features/friends/SearchedList'
import type { CatalogFact } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { usePageTexts, type PageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import pages from './AdminPages.module.css'
import { entryPath, knownBreweryPath } from './adminPaths'
import { AdminRow } from './AdminRow'
import styles from './AssistantFacts.module.css'
import { ConfirmedAction } from './ConfirmedAction'
import { StatusTag } from './StatusTag'
import { useAdminTexts } from './useAdminTexts'
import { useUndoFact } from './useAssistant'
import { useDayName } from './useDayName'
import { useFieldValue } from './useFieldValue'

const PAGE_SIZE = 100

const siteOf = (source: string) => new URL(source).hostname.replace(/^www\./, '')

const pathOf = ({ beerId, breweryId }: CatalogFact) =>
  beerId === null ? knownBreweryPath(breweryId ?? '') : entryPath(beerId)

function SourceLink({ source }: { readonly source: string }) {
  const { assistant } = usePageTexts()
  const site = siteOf(source)
  return (
    <ButtonLink variant="ghost" to={source} inNewTab ariaLabel={assistant.seeSource(site)}>
      <ExternalLink className={pages.icon} aria-hidden="true" />
      <span className={styles.site}>{site}</span>
    </ButtonLink>
  )
}

const undoTextsOf = ({ field, beerId }: CatalogFact, { assistant }: PageTexts) => {
  if (field !== 'name') return assistant.undo
  return beerId === null ? assistant.removeBrewery : assistant.removeBeer
}

function UndoFact({ fact }: { readonly fact: CatalogFact }) {
  const pageTexts = usePageTexts()
  const undoing = useUndoFact(fact.id)
  return (
    <ConfirmedAction
      texts={undoTextsOf(fact, pageTexts)}
      change={undoing}
      variant="ghostDanger"
      onConfirm={() => undoing.mutate()}
    />
  )
}

type FactRowProps = { readonly fact: CatalogFact; readonly readAt: number }

function FactRow({ fact, readAt }: FactRowProps) {
  const { story: stories } = useTexts()
  const { assistant } = usePageTexts()
  const admin = useAdminTexts()
  const dayName = useDayName(readAt)
  const valueOf = useFieldValue(fact.field)
  const { beerId, entryName, field, value, story, source, filledAt, isUndone } = fact
  const shown = value === null ? assistant.removedFromCatalog : valueOf(value)
  const Icon = beerId === null ? Factory : Beer
  return (
    <AdminRow
      picture={
        <Cap>
          <Icon className={pages.icon} />
        </Cap>
      }
      title={entryName}
      detail={assistant.fact(admin.fields[field], story === null ? shown : stories.tell(story))}
      to={pathOf(fact)}
      actions={
        <>
          <SourceLink source={source} />
          {!isUndone && <UndoFact fact={fact} />}
        </>
      }
    >
      <span>{dayName(filledAt)}</span>
      {isUndone && <StatusTag tone="waiting">{assistant.undone}</StatusTag>}
    </AdminRow>
  )
}

type AssistantFactsProps = {
  readonly facts: readonly CatalogFact[]
  readonly count: number
  readonly readAt: number
  readonly isReadingMore: boolean
  readonly onReadMore: () => void
}

export function AssistantFacts({
  facts,
  count,
  readAt,
  isReadingMore,
  onReadMore,
}: AssistantFactsProps) {
  const { assistant } = usePageTexts()
  const admin = useAdminTexts()
  const leftOut = count - facts.length
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{assistant.written}</h2>
      {facts.length === 0 && <p>{assistant.nothingWritten}</p>}
      {leftOut > 0 && <p className={pages.text}>{admin.firstOnes(facts.length, count)}</p>}
      <SearchedList
        items={facts}
        nameOf={({ entryName }) => entryName}
        label={assistant.searchFact}
        nothing={assistant.noFactFound}
      >
        {(found) => (
          <ul className={clsx(pages.list, pages.wideList)} aria-label={assistant.written}>
            {found.map((fact) => (
              <FactRow key={fact.id} fact={fact} readAt={readAt} />
            ))}
          </ul>
        )}
      </SearchedList>
      {leftOut > 0 && (
        <div className={pages.actions}>
          <Button variant="ghost" loading={isReadingMore} onClick={onReadMore}>
            {admin.nextOnes(Math.min(leftOut, PAGE_SIZE))}
          </Button>
        </div>
      )}
    </section>
  )
}
