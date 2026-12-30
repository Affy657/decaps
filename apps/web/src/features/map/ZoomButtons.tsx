import { Minus, Plus } from 'lucide-react'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import styles from './ZoomButtons.module.css'

const ZOOM_STEP = 2

export function ZoomButtons({ onZoom }: { readonly onZoom: (factor: number) => void }) {
  const { map: texts } = usePageTexts()
  return (
    <div className={styles.zoom}>
      <IconButton
        icon={Plus}
        ariaLabel={texts.closer}
        variant="raised"
        onClick={() => onZoom(ZOOM_STEP)}
      />
      <IconButton
        icon={Minus}
        ariaLabel={texts.farther}
        variant="raised"
        onClick={() => onZoom(1 / ZOOM_STEP)}
      />
    </div>
  )
}
