import { ScanBarcode } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { ArrangedBeers } from '@/features/collection/ArrangedBeers'
import { CollectionHeader } from '@/features/collection/CollectionHeader'
import { LoadingCollection } from '@/features/collection/LoadingCollection'
import { MemoryNotice } from '@/features/collection/MemoryNotice'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { problemOf } from '@/shared/api/problem'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { onShelf, type CollectedExtra } from './collectedExtra'
import { ExtraSheet } from './ExtraSheet'
import { EXTRA_SHELF } from './extraShelf'
import styles from './ExtrasPage.module.css'
import { ShelvedExtra } from './ShelvedExtra'
import { useExtras } from './useExtras'

const GHOSTS = 6

function NoExtra() {
  const { extras } = useTexts()
  return (
    <>
      <GhostFrames count={GHOSTS} />
      <div className={styles.empty}>
        <h2 className={styles.title}>{extras.emptyTitle}</h2>
        <p>{extras.emptyText}</p>
        <ButtonLink to={PATHS.scan}>
          <ScanBarcode aria-hidden="true" />
          {extras.scan}
        </ButtonLink>
      </div>
    </>
  )
}

type ShelfProps = {
  readonly extras: readonly CollectedExtra[]
  readonly notice: ReactNode
  readonly onBack: () => void
}

function ExtraShelf({ extras, notice, onBack }: ShelfProps) {
  const texts = useTexts()
  const [opening, setOpening] = useState({ id: '', count: 0 })
  const [isOpen, setIsOpen] = useState(false)
  const opened = extras.find(({ extra }) => extra.id === opening.id)
  const open = (id: string) => {
    setOpening(({ count }) => ({ id, count: count + 1 }))
    setIsOpen(true)
  }
  return (
    <>
      <ArrangedBeers
        beers={extras.map(onShelf)}
        owner="you"
        shelf={EXTRA_SHELF}
        notice={notice}
        header={{ title: texts.extras.count(extras.length), onBack }}
        choice={{
          title: texts.extras.title,
          first: [],
          renderBeer: (shelved, layout) => (
            <ShelvedExtra shelved={shelved} layout={layout} onOpen={() => open(shelved.id)} />
          ),
        }}
      />
      {opened !== undefined && (
        <ExtraSheet
          key={opening.count}
          owned={opened}
          open={isOpen}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}

function ExtrasScreen() {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const query = useExtras()
  const { data: extras } = query
  const notice = <MemoryNotice query={query} />
  const problem = problemOf(query.error, query.isPaused)
  if (extras !== undefined && extras.length > 0) {
    return <ExtraShelf extras={extras} notice={notice} onBack={goBack} />
  }
  if (extras === undefined && problem !== null) {
    return <OutageScreen problem={problem} onRetry={() => void query.refetch()} />
  }
  const header = { title: texts.extras.title, onBack: goBack }
  if (extras === undefined) {
    return <LoadingCollection header={header} text={texts.extras.loading} shelf={EXTRA_SHELF} />
  }
  return (
    <>
      <CollectionHeader {...header} />
      <div className={styles.content}>
        {notice}
        <NoExtra />
      </div>
    </>
  )
}

export function ExtrasPage() {
  const main = useRef<HTMLElement>(null)
  const count = useExtras().data?.length ?? 0
  const lastCount = useRef(count)

  useEffect(() => {
    if (count < lastCount.current) main.current?.focus()
    lastCount.current = count
  }, [count])

  return (
    <main ref={main} className={styles.page} tabIndex={-1}>
      <Bubbles moving behindPage />
      <ExtrasScreen />
    </main>
  )
}
