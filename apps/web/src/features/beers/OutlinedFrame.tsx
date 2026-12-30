import { clsx } from 'clsx'
import { CrimpedFrame } from '@/shared/components/CrimpedFrame/CrimpedFrame'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { FormatOutline } from './FormatOutline'
import styles from './OutlinedFrame.module.css'

type OutlinedFrameProps = {
  readonly format: BeerFormat | null
  readonly isToFind: boolean
  readonly look?: 'ghost' | 'strongGhost'
}

export function OutlinedFrame({ format, isToFind, look = 'ghost' }: OutlinedFrameProps) {
  const { beer } = useTexts()
  return (
    <CrimpedFrame shape="portrait" look={look}>
      <span className={clsx(styles.outline, styles[look])}>
        <FormatOutline format={format} />
        {isToFind && <span className={styles.mark}>{beer.unknown}</span>}
      </span>
    </CrimpedFrame>
  )
}
