import { ScannedBeerResult } from '@/features/beers/ScannedBeerResult'
import { Button } from '@/shared/components/Button/Button'
import { Spinner } from '@/shared/components/Spinner/Spinner'
import { StateMessage } from '@/shared/components/StateMessage/StateMessage'
import { fr } from '@/shared/i18n/fr'
import styles from './ScanPage.module.css'
import { useBarcodeScanner } from './useBarcodeScanner'

export function ScanPage() {
  const { videoRef, status, error, gtin, start, scan } = useBarcodeScanner()
  const isAiming = status === 'scanning'

  return (
    <main className={styles.page}>
      <video ref={videoRef} className={styles.video} muted playsInline />
      {isAiming && (
        <>
          <div className={styles.frame} aria-hidden="true" />
          <p className={styles.hint}>{fr.scan.aim}</p>
        </>
      )}
      <section className={styles.sheet}>
        {status === 'idle' && (
          <>
            <h1 className={styles.title}>{fr.scan.title}</h1>
            <p className={styles.intro}>{fr.scan.intro}</p>
            <Button fullWidth onClick={() => void start()}>
              {fr.scan.start}
            </Button>
          </>
        )}
        {status === 'starting' && <Spinner ariaLabel={fr.common.loading} />}
        {status === 'error' && error !== null && (
          <StateMessage
            tone="error"
            title={fr.scan.errors[error]}
            action={
              <Button onClick={() => void start()} variant="secondary">
                {fr.common.retry}
              </Button>
            }
          />
        )}
        {status === 'read' && (
          <>
            <ScannedBeerResult gtin={gtin} />
            <Button fullWidth onClick={scan}>
              {fr.scan.again}
            </Button>
          </>
        )}
      </section>
    </main>
  )
}
