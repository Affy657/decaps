import { Trash2 } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import styles from './ErasableHeader.module.css'

type ErasableHeaderProps = {
  readonly as: 'h2' | 'h3'
  readonly id: string
  readonly title: string
  readonly eraseLabel: string
  readonly onErase: () => void
}

export function ErasableHeader({
  as: Heading,
  id,
  title,
  eraseLabel,
  onErase,
}: ErasableHeaderProps) {
  return (
    <div className={styles.header}>
      <Heading id={id} className={styles.heading}>
        {title}
      </Heading>
      <IconButton icon={Trash2} ariaLabel={eraseLabel} onClick={onErase} />
    </div>
  )
}
