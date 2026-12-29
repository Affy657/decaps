import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactElement, ReactNode } from 'react'
import { Problem } from '@/features/account/Problem'
import { findNetwork } from '@/shared/api/findNetwork'
import { Button } from '@/shared/components/Button/Button'
import { Card } from '@/shared/components/Card/Card'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './Loaded.module.css'

const NO_NETWORK = new Error('Offline')

type LoadedProps<Data> = {
  readonly query: UseQueryResult<Data>
  readonly loading: ReactElement
  readonly children: (data: Data) => ReactNode
}

export function Loaded<Data>({ query, loading, children }: LoadedProps<Data>) {
  const texts = useTexts()
  const { data, error, isPaused, refetch } = query
  if (data !== undefined) return <>{children(data)}</>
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
