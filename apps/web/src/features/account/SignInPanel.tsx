import { clsx } from 'clsx'
import { KeyRound, Link2 } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import { useLoaderData, useLocation, useSearchParams } from 'react-router'
import { Button } from '@/shared/components/Button/Button'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { focusOnMount } from '@/shared/focusOnMount'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { PATHS } from '@/shared/paths'
import { useSimulation } from '@/shared/simulation/useSimulation'
import { isEmbeddedBrowser } from './embeddedBrowser'
import { GoogleFailure } from './GoogleFailure'
import { GoogleMark } from './GoogleMark'
import { saysAccount, withAccount } from './knownAccount'
import { canAskForPasskey, canUseKnownPasskey } from './knownPasskey'
import type { VisitorData } from './receiveVisitor'
import styles from './SignInPanel.module.css'
import { usePasskeySignIn } from './usePasskeySignIn'

function WaysToSignIn({ googleAddress }: { readonly googleAddress: string }) {
  const { home } = useTexts()
  const isSimulated = useSimulation() !== null
  const isEmbedded = isEmbeddedBrowser()
  const passkey = usePasskeySignIn()
  const knowsOne = useMemo(() => canUseKnownPasskey(), [])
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
      {!knowsOne && canAskForPasskey() && (
        <Button variant="ghost" loading={passkey.isPending} onClick={signIn}>
          {home.havePasskey}
        </Button>
      )}
    </>
  )
}

function Question() {
  const { home } = useTexts()
  const { pathname } = useLocation()
  return (
    <>
      <ButtonLink to={PATHS.invitation}>
        <Link2 aria-hidden="true" />
        {home.haveInvitation}
      </ButtonLink>
      <ButtonLink to={withAccount(pathname)} variant="secondary">
        {home.haveAccount}
      </ButtonLink>
    </>
  )
}

export function SignInPanel({ children }: { readonly children: ReactNode }) {
  const { about, home } = useTexts()
  const { googleAddress, isAsked, problem } = useLoaderData<VisitorData>()
  const [address] = useSearchParams()
  return (
    <div className={styles.panel} data-surface="light">
      {problem === null ? (
        <div
          ref={saysAccount(address) ? focusOnMount : undefined}
          tabIndex={-1}
          className={styles.words}
        >
          {children}
        </div>
      ) : (
        <GoogleFailure problem={problem} />
      )}
      {isAsked ? <Question /> : <WaysToSignIn googleAddress={googleAddress} />}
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
