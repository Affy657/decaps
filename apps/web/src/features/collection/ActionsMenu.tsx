import { Ellipsis } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { Sheet } from '@/shared/components/Sheet/Sheet'
import type { Explanation } from '@/shared/components/WithInfo/explanation'
import { useTexts } from '@/shared/i18n/useTexts'

type ActionsMenuProps = {
  readonly open: boolean
  readonly title: string
  readonly info?: Explanation | undefined
  readonly footer?: ReactNode
  readonly look?: 'raised' | 'highlighted'
  readonly onOpen: () => void
  readonly onClose: () => void
  readonly children: ReactNode
}

export function ActionsMenu({ look = 'raised', onOpen, children, ...sheet }: ActionsMenuProps) {
  const { beerPage, common } = useTexts()
  return (
    <>
      <IconButton
        icon={Ellipsis}
        ariaLabel={beerPage.moreActions}
        variant={look}
        onClick={onOpen}
      />
      <Sheet {...sheet} closeLabel={common.close}>
        {children}
      </Sheet>
    </>
  )
}
