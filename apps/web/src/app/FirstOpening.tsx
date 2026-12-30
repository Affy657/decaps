import { lazy, Suspense, useEffect, type ComponentType } from 'react'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { LoadingPage } from './pages/LoadingPage'

type FirstOpeningProps = {
  readonly onLeave: () => void
}

function MissingTour({ onLeave }: FirstOpeningProps) {
  useEffect(() => onLeave(), [onLeave])
  return null
}

const Tour = lazy<ComponentType<FirstOpeningProps>>(async () => {
  try {
    const [{ WelcomeTour }, { welcomeTour }] = await Promise.all([
      import('@/features/welcome/WelcomeTour'),
      loadPageTexts(),
    ])
    return { default: ({ onLeave }) => <WelcomeTour texts={welcomeTour} onLeave={onLeave} /> }
  } catch {
    return { default: MissingTour }
  }
})

export function FirstOpening({ onLeave }: FirstOpeningProps) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <Tour onLeave={onLeave} />
    </Suspense>
  )
}
