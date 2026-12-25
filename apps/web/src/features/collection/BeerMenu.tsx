import { Ellipsis } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import { useTexts } from '@/shared/i18n/useTexts'

type BeerMenuProps = {
  readonly open: boolean
  readonly title: string
  readonly footer?: ReactNode
  readonly onOpen: () => void
  readonly onClose: () => void
  readonly children: ReactNode
}

export function BeerMenu({ open, title, footer, onOpen, onClose, children }: BeerMenuProps) {
  const { beerPage, common } = useTexts()
  return (
    <>
      <IconButton
        icon={Ellipsis}
        ariaLabel={beerPage.moreActions}
        variant="raised"
        onClick={onOpen}
      />
      <Sheet open={open} title={title} closeLabel={common.close} onClose={onClose} footer={footer}>
        {children}
      </Sheet>
    </>
  )
}
