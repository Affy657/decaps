import { clsx } from 'clsx'
import { KeyRound } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useLoaderData } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { PATHS } from '@/shared/paths'
import { useSimulation } from '@/shared/simulation/useSimulation'
import { isEmbeddedBrowser } from './embeddedBrowser'
import { GoogleFailure } from './GoogleFailure'
import { GoogleMark } from './GoogleMark'
import { canAskForPasskey, knownPasskey } from './knownPasskey'
import type { VisitorData } from './receiveVisitor'
import styles from './SignInPanel.module.css'
import { usePasskeySignIn } from './usePasskeySignIn'

function WaysToSignIn({ googleAddress }: { readonly googleAddress: string }) {
  const { home } = useTexts()
  const isSimulated = useSimulation() !== null
  const isEmbedded = isEmbeddedBrowser()
  const canAsk = canAskForPasskey()
  const passkey = usePasskeySignIn()
  const knowsOne = useMemo(() => canAsk && knownPasskey() !== null, [canAsk])
  const signIn = () => passkey.mutate()

  return (
    <>
      <Problem error={passkey.error} />
      {knowsOne && (
        <Button fullWidth loading={passkey.isPending} onClick={signIn}>
          <KeyRound aria-hidden="true" />
          {home.usePasskey}
        </Button>
      )}
      {!isEmbedded && (
        <div className={clsx(styles.google, !knowsOne && styles.first)}>
          <ButtonLink to={googleAddress} variant="secondary" reloadDocument={!isSimulated}>
            <GoogleMark />
            {home.signInWithGoogle}
          </ButtonLink>
        </div>
      )}
      <ButtonLink to={PATHS.signIn} variant={isEmbedded ? 'secondary' : 'ghost'}>
        {home.signInByEmail}
      </ButtonLink>
      {!knowsOne && canAsk && (
        <Button variant="ghost" loading={passkey.isPending} onClick={signIn}>
          {home.havePasskey}
        </Button>
      )}
    </>
  )
}

export function SignInPanel({ children }: { readonly children: ReactNode }) {
  const { about, home } = useTexts()
  const { googleAddress, problem } = useLoaderData<VisitorData>()
  return (
    <div className={styles.panel} data-surface="light">
      {problem === null ? (
        <div className={styles.words}>{children}</div>
      ) : (
        <GoogleFailure problem={problem} />
      )}
      <WaysToSignIn googleAddress={googleAddress} />
      <p className={styles.legal}>{home.legal}</p>
      <nav className={styles.about} aria-label={about.title}>
        <ButtonLink variant="ghost" to={PATHS.privacy}>
          {about.privacy}
        </ButtonLink>
        <ButtonLink variant="ghost" to={PATHS.legalNotice}>
          {about.legalNotice}
        </ButtonLink>
      </nav>
    </div>
  )
}
