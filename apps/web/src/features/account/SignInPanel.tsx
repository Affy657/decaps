import type { ReactNode } from 'react'
import { useLoaderData } from 'react-router'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useSimulation } from '@/shared/simulation/useSimulation'
import { GoogleFailure } from './GoogleFailure'
import { GoogleMark } from './GoogleMark'
import type { VisitorData } from './receiveVisitor'
import styles from './SignInPanel.module.css'

export function SignInPanel({ children }: { readonly children: ReactNode }) {
  const { about, home } = useTexts()
  const { googleAddress, problem } = useLoaderData<VisitorData>()
  const isSimulated = useSimulation() !== null
  return (
    <div className={styles.panel} data-surface="light">
      {problem === null ? (
        <div className={styles.words}>{children}</div>
      ) : (
        <GoogleFailure problem={problem} />
      )}
      <ButtonLink to={googleAddress} variant="secondary" reloadDocument={!isSimulated}>
        <GoogleMark />
        {home.signInWithGoogle}
      </ButtonLink>
      <ButtonLink to={PATHS.signIn}>{home.signInByEmail}</ButtonLink>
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
