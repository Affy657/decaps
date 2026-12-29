import { X } from 'lucide-react'
import { useNavigate } from 'react-router'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'

export function CloseScan() {
  const texts = useTexts()
  const navigate = useNavigate()
  return (
    <IconButton
      icon={X}
      ariaLabel={texts.common.close}
      variant="raised"
      onClick={() => void navigate(PATHS.collection)}
    />
  )
}
