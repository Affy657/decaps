import type { Engine } from './scan/detector'
import { useBarcodeScanner } from './scan/useBarcodeScanner'

const FORMAT_LABELS: Record<string, string> = {
  ean_13: 'EAN-13',
  ean_8: 'EAN-8',
  upc_a: 'UPC-A',
  upc_e: 'UPC-E',
  qr_code: 'QR',
}

const ENGINE_LABELS: Record<Engine, string> = { natif: 'natif', zxing: 'ZXing' }

const SUCCESS_LIMIT_MS = 2000

const formatSeconds = (durationMs: number) => `${(durationMs / 1000).toFixed(1).replace('.', ',')} s`

function forcedEngineFromUrl(): Engine | null {
  const engine = new URLSearchParams(window.location.search).get('moteur')
  return engine === 'zxing' || engine === 'natif' ? engine : null
}

export default function ScanTest() {
  const forcedEngine = forcedEngineFromUrl()
  const { videoRef, status, engine, error, reads, diagnostic, start, scan } = useBarcodeScanner(forcedEngine)
  const [lastRead] = reads
  const averageMs = reads.length === 0 ? 0 : reads.reduce((sum, read) => sum + read.durationMs, 0) / reads.length
  const otherEngine: Engine = engine === 'zxing' ? 'natif' : 'zxing'

  return (
    <main className="camera">
      <video ref={videoRef} className="camera__video" muted playsInline />
      <header className="camera__top">Test du scan</header>
      {status === 'scanning' && (
        <>
          <div className="frame">
            <i />
            <i />
            <i />
            <i />
            <u />
          </div>
          <p className="hint">Vise le code-barres</p>
        </>
      )}
      <section className="sheet">
        {status === 'idle' && (
          <>
            <h1>Scan de code-barres</h1>
            <p>Lance la caméra et vise une bière.</p>
            <button className="primary" onClick={() => void start()}>
              Lancer la caméra
            </button>
          </>
        )}
        {status === 'starting' && <h1>Ouverture de la caméra</h1>}
        {status === 'error' && (
          <>
            <h1>Le scan ne démarre pas</h1>
            <p>{error}</p>
            <button className="primary" onClick={() => void start()}>
              Réessayer
            </button>
          </>
        )}
        {status === 'scanning' && <h1>Recherche d'un code</h1>}
        {status === 'read' && lastRead !== undefined && (
          <>
            <h1 data-testid="gtin">{lastRead.gtin}</h1>
            <p className={lastRead.durationMs <= SUCCESS_LIMIT_MS ? 'ok' : 'slow'} data-testid="duration">
              Lu en {formatSeconds(lastRead.durationMs)}, {FORMAT_LABELS[lastRead.format] ?? lastRead.format}
            </p>
            <button className="primary" onClick={scan}>
              Scanner à nouveau
            </button>
          </>
        )}
        {engine !== null && (
          <p className="meta">
            Moteur {ENGINE_LABELS[engine]}
            {reads.length > 0 && `, ${reads.length} lecture${reads.length > 1 ? 's' : ''}, moyenne ${formatSeconds(averageMs)}`}
          </p>
        )}
        {diagnostic.frames > 0 && (
          <p className="meta" data-testid="diagnostic">
            {diagnostic.size}, {diagnostic.frames} images, {diagnostic.averageFrameMs} ms par image
          </p>
        )}
        {diagnostic.lastError !== null && (
          <p className="slow" data-testid="engine-error">
            {diagnostic.lastError}
          </p>
        )}
        {status !== 'starting' && (
          <a className="switch" href={`?moteur=${otherEngine}`}>
            Essayer le moteur {ENGINE_LABELS[otherEngine]}
          </a>
        )}
      </section>
    </main>
  )
}
