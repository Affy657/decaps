import { ScannedBeerResult } from '@/features/beers/ScannedBeerResult'
import { Button } from '@/shared/components/Button/Button'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ScanPage.module.css'
import { useBarcodeScanner } from './useBarcodeScanner'

export function ScanPage() {
  const texts = useTexts()
  const { videoRef, status, error, gtin, start, scan } = useBarcodeScanner()
  const isAiming = status === 'scanning'

  return (
    <main className={styles.page}>
      <video ref={videoRef} className={styles.video} muted playsInline />
      {isAiming && (
        <>
          <div className={styles.frame} aria-hidden="true" />
          <p className={styles.hint}>{texts.scan.aim}</p>
        </>
      )}
      <section className={styles.sheet}>
        {status === 'idle' && (
          <>
            <h1 className={styles.title}>{texts.scan.title}</h1>
            <p className={styles.intro}>{texts.scan.intro}</p>
            <Button fullWidth onClick={() => void start()}>
              {texts.scan.start}
            </Button>
          </>
        )}
        {status === 'starting' && <Spinner ariaLabel={texts.common.loading} />}
        {status === 'error' && error !== null && (
          <StateMessage
            tone="error"
            title={texts.scan.errors[error]}
            action={
              <Button onClick={() => void start()} variant="secondary">
                {texts.common.retry}
              </Button>
            }
          />
        )}
        {status === 'read' && (
          <>
            <ScannedBeerResult gtin={gtin} />
            <Button fullWidth onClick={scan}>
              {texts.scan.again}
            </Button>
          </>
        )}
      </section>
    </main>
  )
}
