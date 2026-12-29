import { Button } from '@/shared/components/Button/Button'
import pages from './AdminPages.module.css'
import { useAdminTexts } from './useAdminTexts'

const PAGE_SIZE = 100

type NextOnesProps = {
  readonly leftOut: number
  readonly isReading: boolean
  readonly onRead: () => void
}

export function NextOnes({ leftOut, isReading, onRead }: NextOnesProps) {
  const admin = useAdminTexts()
  if (leftOut <= 0) return null
  return (
    <div className={pages.actions}>
      <Button variant="ghost" loading={isReading} onClick={onRead}>
        {admin.nextOnes(Math.min(leftOut, PAGE_SIZE))}
      </Button>
    </div>
  )
}
