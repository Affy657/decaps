import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react'
import { Outlet, useLoaderData } from 'react-router'
import { arriveAtTop } from '@/shared/arriveAtTop'
import type { PageTexts } from '@/shared/i18n/pageTexts'
import { LoadingPage } from './pages/LoadingPage'

type ExitProps = { readonly onStay: () => void }

function StayWithoutAsking({ onStay }: ExitProps) {
  useEffect(onStay, [onStay])
  return null
}

const ExitPage = lazy<ComponentType<ExitProps>>(async () => {
  try {
    return { default: (await import('@/features/account/signInPages')).ExitPage }
  } catch {
    return { default: StayWithoutAsking }
  }
})

export function WayOut() {
  const texts = useLoaderData<PageTexts | null>()
  const [isStaying, setIsStaying] = useState(false)
  useEffect(() => {
    if (isStaying) arriveAtTop(document.querySelector('h1'))
  }, [isStaying])
  if (texts === null || isStaying) return <Outlet />
  return (
    <Suspense fallback={<LoadingPage />}>
      <ExitPage onStay={() => setIsStaying(true)} />
    </Suspense>
  )
}
