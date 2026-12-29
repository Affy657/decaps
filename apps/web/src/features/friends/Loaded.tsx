import type { UseQueryResult } from '@tanstack/react-query'
import { createContext, useContext, type ReactElement, type ReactNode } from 'react'
import { Problem } from '@/features/account/Problem'
import { MemoryNotice } from '@/features/collection/MemoryNotice'
import { isMissing } from '@/shared/api/errors'
import { findNetwork } from '@/shared/api/findNetwork'
import { problemOf } from '@/shared/api/problem'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Loaded.module.css'

const NO_NETWORK = new Error('Offline')
const IsMemoryAnnounced = createContext(false)

type LoadedProps<Data> = {
  readonly query: UseQueryResult<Data>
  readonly loading: ReactElement
  readonly children: (data: Data) => ReactNode
}

export function Loaded<Data>({ query, loading, children }: LoadedProps<Data>) {
  const texts = useTexts()
  const { data, error, isPaused, refetch } = query
  const isAnnounced = useContext(IsMemoryAnnounced)
  const isFromMemory = isAnnounced || problemOf(error, isPaused) !== null
  if (data !== undefined && !isMissing(error)) {
    return (
      <IsMemoryAnnounced value={isFromMemory}>
        {!isAnnounced && <MemoryNotice query={query} />}
        {children(data)}
      </IsMemoryAnnounced>
    )
  }
  if (error === null && !isPaused) return loading
  const retry = () => {
    if (isPaused) void findNetwork()
    else void refetch()
  }
  return (
    <div className={styles.failure}>
      <Card>
        <Problem error={error ?? NO_NETWORK} />
      </Card>
      <Button onClick={retry}>{texts.common.retry}</Button>
    </div>
  )
}
