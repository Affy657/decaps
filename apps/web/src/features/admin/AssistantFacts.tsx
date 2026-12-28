import { clsx } from 'clsx'
import { Beer, ExternalLink, Factory } from 'lucide-react'
import { SearchedList } from '@/features/friends/SearchedList'
import type { CatalogFact } from '@/shared/api/client'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Cap } from '@/shared/components/Cap/Cap'
import { usePageTexts } from '@/shared/i18n/pageTexts'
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

const LATEST_LIMIT = 100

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

function UndoFact({ fact }: { readonly fact: CatalogFact }) {
  const { assistant } = usePageTexts()
  const undoing = useUndoFact(fact.id)
  return (
    <ConfirmedAction
      texts={fact.field === 'name' ? assistant.removeBrewery : assistant.undo}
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
  const Icon = beerId === null ? Factory : Beer
  return (
    <AdminRow
      picture={
        <Cap>
          <Icon className={pages.icon} />
        </Cap>
      }
      title={entryName}
      detail={assistant.fact(
        admin.fields[field],
        story === null ? valueOf(value) : stories.tell(story),
      )}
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
  readonly readAt: number
}

export function AssistantFacts({ facts, readAt }: AssistantFactsProps) {
  const { assistant } = usePageTexts()
  return (
    <section className={pages.section}>
      <h2 className={pages.heading}>{assistant.written}</h2>
      {facts.length === 0 && <p>{assistant.nothingWritten}</p>}
      {facts.length >= LATEST_LIMIT && (
        <p className={pages.text}>{assistant.latest(facts.length)}</p>
      )}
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
    </section>
  )
}
