import { clsx } from 'clsx'
import { useId, type ReactNode } from 'react'
import styles from './CrimpedFrame.module.css'

const CRIMPED_EDGE =
  'M48.0 4.0Q58.0 -4.0 68.0 4.0Q78.0 -4.0 88.0 4.0Q98.0 -4.0 108.0 4.0Q118.0 -4.0 128.0 4.0Q138.0 -4.0 148.0 4.0Q158.0 -4.0 168.0 4.0Q178.0 -4.0 188.0 4.0Q198.7 -3.9 207.9 5.6Q221.0 2.4 225.3 15.2Q238.5 18.0 236.7 31.4Q247.3 39.7 240.0 51.0Q248.0 61.0 240.0 71.0Q248.0 81.0 240.0 91.0Q248.0 101.0 240.0 111.0Q248.0 121.0 240.0 131.0Q248.0 141.0 240.0 151.0Q248.0 161.0 240.0 171.0Q248.0 181.0 240.0 191.0Q246.9 202.6 235.9 210.4Q237.1 223.9 223.8 226.1Q218.9 238.7 205.9 234.9Q196.5 244.0 186.0 236.0Q176.0 244.0 166.0 236.0Q156.0 244.0 146.0 236.0Q136.0 244.0 126.0 236.0Q116.0 244.0 106.0 236.0Q96.0 244.0 86.0 236.0Q76.0 244.0 66.0 236.0Q56.0 244.0 46.0 236.0Q34.0 242.1 26.9 230.6Q13.4 230.8 12.1 217.4Q-0.2 211.6 4.6 199.0Q-4.0 189.2 4.0 179.0Q-4.0 169.0 4.0 159.0Q-4.0 149.0 4.0 139.0Q-4.0 129.0 4.0 119.0Q-4.0 109.0 4.0 99.0Q-4.0 89.0 4.0 79.0Q-4.0 69.0 4.0 59.0Q-4.0 48.6 4.9 39.0Q0.8 26.2 13.2 21.0Q15.2 7.7 28.7 8.5Q36.3 -2.7 48.0 4.0Z'
const CRIMPED_WINDOW =
  'M48.0 13.0Q58.0 5.0 68.0 13.0Q78.0 5.0 88.0 13.0Q98.0 5.0 108.0 13.0Q118.0 5.0 128.0 13.0Q138.0 5.0 148.0 13.0Q158.0 5.0 168.0 13.0Q178.0 5.0 188.0 13.0Q198.9 5.1 208.0 15.1Q221.7 13.5 224.1 27.1Q236.4 33.3 230.9 46.0Q239.0 56.0 231.0 66.0Q239.0 76.0 231.0 86.0Q239.0 96.0 231.0 106.0Q239.0 116.0 231.0 126.0Q239.0 136.0 231.0 146.0Q239.0 156.0 231.0 166.0Q239.0 176.0 231.0 186.0Q238.7 197.2 228.1 205.9Q228.9 219.6 215.2 221.2Q208.3 233.2 196.0 227.0Q186.0 235.0 176.0 227.0Q166.0 235.0 156.0 227.0Q146.0 235.0 136.0 227.0Q126.0 235.0 116.0 227.0Q106.0 235.0 96.0 227.0Q86.0 235.0 76.0 227.0Q66.0 235.0 56.0 227.0Q45.1 234.9 36.0 224.9Q22.3 226.5 19.9 212.9Q7.6 206.7 13.1 194.0Q5.0 184.0 13.0 174.0Q5.0 164.0 13.0 154.0Q5.0 144.0 13.0 134.0Q5.0 124.0 13.0 114.0Q5.0 104.0 13.0 94.0Q5.0 84.0 13.0 74.0Q5.0 64.0 13.0 54.0Q5.3 42.8 15.9 34.1Q15.1 20.4 28.8 18.8Q35.7 6.8 48.0 13.0Z'

type CrimpedFrameProps = {
  readonly photo?: string
  readonly muted?: boolean
  readonly children?: ReactNode
}

export function CrimpedFrame({ photo, muted = false, children }: CrimpedFrameProps) {
  const windowId = useId()
  return (
    <span className={styles.frame}>
      <svg
        className={clsx(styles.shape, muted && styles.muted)}
        viewBox="0 0 244 240"
        aria-hidden="true"
      >
        <clipPath id={windowId}>
          <path d={CRIMPED_WINDOW} />
        </clipPath>
        <path className={styles.edge} d={CRIMPED_EDGE} />
        <path
          className={clsx(styles.window, photo !== undefined && styles.filled)}
          d={CRIMPED_WINDOW}
        />
        {photo !== undefined && (
          <g clipPath={`url(#${windowId})`}>
            <image href={photo} width="244" height="240" preserveAspectRatio="xMidYMid slice" />
          </g>
        )}
      </svg>
      {children}
    </span>
  )
}
