import { FillingFrames } from '@/features/beers/FrameGrid'
import styles from './LoadingCollection.module.css'

export function LoadingCollection({ text }: { readonly text: string }) {
  return (
    <>
      <output className={styles.text}>{text}</output>
      <FillingFrames count={9} />
    </>
  )
}
