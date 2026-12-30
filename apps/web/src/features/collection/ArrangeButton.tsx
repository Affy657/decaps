import { SlidersHorizontal } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'

type ArrangeButtonProps = {
  readonly isFilterable: boolean
  readonly activeCount: number
  readonly onClick: () => void
}

export function ArrangeButton({ isFilterable, activeCount, onClick }: ArrangeButtonProps) {
  const { collection } = useTexts()
  const name = isFilterable ? collection.arrangeAndFilter(activeCount) : collection.arrange
  return (
    <IconButton
      icon={SlidersHorizontal}
      ariaLabel={name}
      variant="raised"
      count={activeCount}
      onClick={onClick}
    />
  )
}
