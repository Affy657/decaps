import { Search } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { focusOnMount } from '@/shared/focusOnMount'
import type { SearchToggle } from './useSearchToggle'

type SearchButtonProps = {
  readonly label: string
  readonly search: SearchToggle
  readonly variant: 'raised' | 'highlighted'
}

export function SearchButton({ label, search, variant }: SearchButtonProps) {
  if (search.text !== null) return null
  return (
    <IconButton
      ref={search.isButtonFocused ? focusOnMount : undefined}
      icon={Search}
      ariaLabel={label}
      variant={variant}
      onClick={search.open}
    />
  )
}
