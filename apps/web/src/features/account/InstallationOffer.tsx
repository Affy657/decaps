import { Download, X } from 'lucide-react'
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from 'react'
import { Button } from '@/shared/components/Button/Button'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { DrawnPhone } from './DrawnPhone'
import { acceptOffer, useInstallationWay } from './installation'
import {
  acceptInstallationOffer,
  closeInstallationOffer,
  isInstallationOfferDue,
} from './installationOffer'
import styles from './InstallationOffer.module.css'
import { InstallSheet } from './InstallSheet'

type PopUpProps = { readonly onClose: () => void; readonly children: ReactNode }

function PopUp({ onClose, children }: PopUpProps) {
  const { common, installation } = useTexts()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    titleRef.current?.focus()
    return () => dialog?.close()
  }, [])

  const askBeforeBrowserClose = (event: SyntheticEvent) => {
    event.preventDefault()
    onClose()
  }
  const reportBrowserClose = () => {
    if (dialogRef.current?.open === false) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.window}
      aria-labelledby={titleId}
      onCancel={askBeforeBrowserClose}
      onClose={reportBrowserClose}
    >
      <button
        type="button"
        className={styles.scrim}
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
      />
      <div className={styles.panel} data-surface="light">
        <DrawnPhone />
        <div className={styles.words}>
          <h2 ref={titleRef} id={titleId} tabIndex={-1} className={styles.title}>
            {installation.offer}
          </h2>
          <p className={styles.promise}>{installation.promise}</p>
          {children}
          <Button variant="secondary" fullWidth onClick={onClose}>
            {installation.later}
          </Button>
        </div>
        <div className={styles.close}>
          <IconButton icon={X} ariaLabel={common.close} variant="raised" onClick={onClose} />
        </div>
      </div>
    </dialog>
  )
}

export function InstallationOffer() {
  const { installation } = useTexts()
  const way = useInstallationWay()
  const [shown, setShown] = useState<'offer' | 'steps' | 'nothing'>(() =>
    isInstallationOfferDue() ? 'offer' : 'nothing',
  )
  if (way === null) return null

  const close = () => {
    closeInstallationOffer()
    setShown('nothing')
  }
  const install = () => {
    acceptOffer()
    acceptInstallationOffer()
    setShown('nothing')
  }
  const showSteps = () => {
    closeInstallationOffer()
    setShown('steps')
  }

  return (
    <>
      {shown === 'offer' && (
        <PopUp onClose={close}>
          <Button fullWidth onClick={way === 'offer' ? install : showSteps}>
            <Download aria-hidden="true" />
            {way === 'offer' ? installation.install : installation.showSteps}
          </Button>
        </PopUp>
      )}
      <InstallSheet way={way} open={shown === 'steps'} onClose={() => setShown('nothing')} />
    </>
  )
}
