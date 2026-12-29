import { Problem } from '@/features/account/Problem'
import type { ProposedKey } from '@/shared/api/client'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { Card } from '@/shared/components/Card/Card'
import { WithInfo } from '@/shared/components/InfoBubble/InfoBubble'
import { QrCode } from '@/shared/components/QrCode/QrCode'
import { usePageTexts } from '@/shared/i18n/pageTexts'
import { useTexts } from '@/shared/i18n/useTexts'
import { CopyButton } from './CopyButton'
import { DigitsForm } from './DigitsForm'
import styles from './SecondCheck.module.css'
import { useConfirmKey, useProposeKey } from './useSecondCheck'

type NewKeyProps = {
  readonly proposed: ProposedKey
  readonly confirming: ReturnType<typeof useConfirmKey>
}

function NewKey({ proposed, confirming }: NewKeyProps) {
  const { common } = useTexts()
  const { secondCheck } = usePageTexts()
  return (
    <div className={styles.steps}>
      <section className={styles.step}>
        <WithInfo
          info={{ ariaLabel: common.about(secondCheck.addKey), text: secondCheck.knownApps }}
        >
          <h2 className={styles.heading}>{secondCheck.addKey}</h2>
        </WithInfo>
        <QrCode value={proposed.address} ariaLabel={secondCheck.qrCode} />
        <Card>
          <p className={styles.key}>{proposed.secret}</p>
        </Card>
        <CopyButton text={proposed.secret}>{secondCheck.copyKey}</CopyButton>
        <div className={styles.onPhone}>
          <ButtonLink to={proposed.address} variant="secondary">
            {secondCheck.openApp}
          </ButtonLink>
        </div>
      </section>
      <section className={styles.step}>
        <h2 className={styles.heading}>{secondCheck.typeCode}</h2>
        <DigitsForm
          submitLabel={secondCheck.finish}
          request={confirming}
          onSubmit={(code) => confirming.mutate(code)}
        />
      </section>
    </div>
  )
}

type RecoveryCodesProps = { readonly codes: readonly string[]; readonly onKept: () => void }

function RecoveryCodes({ codes, onKept }: RecoveryCodesProps) {
  const { secondCheck } = usePageTexts()
  return (
    <section className={styles.step}>
      <h2 className={styles.heading}>{secondCheck.recoveryCodes}</h2>
      <p>{secondCheck.keepCodes}</p>
      <Card>
        <ul className={styles.codes} aria-label={secondCheck.recoveryCodes}>
          {codes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
      </Card>
      <CopyButton text={codes.join('\n')}>{secondCheck.copyCodes}</CopyButton>
      <Button fullWidth onClick={onKept}>
        {secondCheck.codesKept}
      </Button>
    </section>
  )
}

type KeySetupProps = {
  readonly startLabel: string
  readonly onStart: () => void
  readonly onDone: () => void
}

export function KeySetup({ startLabel, onStart, onDone }: KeySetupProps) {
  const proposing = useProposeKey()
  const confirming = useConfirmKey()
  if (confirming.data !== undefined)
    return <RecoveryCodes codes={confirming.data} onKept={onDone} />
  if (proposing.data !== undefined) {
    return <NewKey proposed={proposing.data} confirming={confirming} />
  }
  return (
    <div className={styles.step}>
      <Problem error={proposing.error} />
      <Button
        fullWidth
        loading={proposing.isPending}
        onClick={() => proposing.mutate(undefined, { onSuccess: onStart })}
      >
        {startLabel}
      </Button>
    </div>
  )
}
