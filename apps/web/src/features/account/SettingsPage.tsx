import {
  Ban,
  ChevronLeft,
  CircleUserRound,
  FileDown,
  Info,
  Lock,
  LogOut,
  MessageCircle,
  MonitorSmartphone,
  Smile,
  Sparkles,
} from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { LooseCap } from '@/features/beers/LooseCap'
import { useLooseCap } from '@/features/beers/useLooseCap'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { SettingsLink } from '@/shared/page/SettingsRow'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import { DeleteAccount } from './DeleteAccount'
import { FeedbackSettings } from './FeedbackSettings'
import { InstallApp } from './InstallApp'
import { LanguageSetting } from './LanguageSetting'
import { NotificationsRow } from './NotificationsRow'
import styles from './SettingsPage.module.css'
import { ThemeSetting } from './ThemeSetting'
import { useProfile, useSignOut } from './useProfile'
import { WorldLeaderboardSetting } from './WorldLeaderboardSetting'

const TOUCHES_TO_PLAY = 3

function HiddenGame() {
  const navigate = useNavigate()
  const hold = useLooseCap(TOUCHES_TO_PLAY)
  return (
    <div className={styles.hiddenGame}>
      <LooseCap hold={hold} onFallen={() => void navigate(PATHS.game)}>
        <Cap>
          <Smile aria-hidden="true" />
        </Cap>
      </LooseCap>
    </div>
  )
}

type SettingsGroupProps = {
  readonly title: string
  readonly beside?: ReactNode
  readonly children: ReactNode
}

function SettingsGroup({ title, beside, children }: SettingsGroupProps) {
  const heading = useId()
  return (
    <section className={styles.section} aria-labelledby={heading}>
      <div className={styles.top}>
        <h2 id={heading} className={styles.heading}>
          {title}
        </h2>
        {beside}
      </div>
      <Card className={styles.rows}>{children}</Card>
    </section>
  )
}

function AppSettings() {
  const { settings } = useTexts()
  return (
    <SettingsGroup title={settings.app}>
      <NotificationsRow />
      <LanguageSetting />
      <ThemeSetting />
      <FeedbackSettings />
      <InstallApp />
    </SettingsGroup>
  )
}

function AccountSettings({ children }: { readonly children: ReactNode }) {
  const { profile: profileTexts, settings } = useTexts()
  const { data: profile } = useProfile()
  return (
    <SettingsGroup title={settings.account}>
      <SettingsLink
        icon={CircleUserRound}
        label={profileTexts.edit}
        value={profile?.username}
        to={PATHS.editProfile}
      />
      <SettingsLink icon={MonitorSmartphone} label={settings.devices} to={PATHS.devices} />
      <SettingsLink icon={Ban} label={settings.blockedMembers} to={PATHS.blockedMembers} />
      <SettingsLink icon={FileDown} label={settings.myData} to={PATHS.myData} />
      <WorldLeaderboardSetting />
      {children}
    </SettingsGroup>
  )
}

function AboutSettings() {
  const { about, memberFeedback, news } = useTexts()
  return (
    <SettingsGroup title={about.title} beside={<HiddenGame />}>
      <SettingsLink
        icon={Sparkles}
        label={news.title}
        value={news.version(import.meta.env.VITE_APP_VERSION)}
        to={PATHS.news}
      />
      <SettingsLink icon={MessageCircle} label={memberFeedback.title} to={PATHS.feedback} />
      <SettingsLink icon={Lock} label={about.privacy} to={PATHS.privacy} />
      <SettingsLink icon={Info} label={about.legalNotice} to={PATHS.legalNotice} />
    </SettingsGroup>
  )
}

function LeaveSettings() {
  const { settings } = useTexts()
  const signingOut = useSignOut()
  return (
    <>
      {signingOut.error !== null && (
        <Card>
          <Problem error={signingOut.error} />
        </Card>
      )}
      <div className={styles.leaving}>
        <Button variant="ghost" loading={signingOut.isPending} onClick={() => signingOut.mutate()}>
          <LogOut aria-hidden="true" />
          {settings.signOut}
        </Button>
        <DeleteAccount />
      </div>
    </>
  )
}

export function SettingsPage({ children }: { readonly children?: ReactNode }) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)

  return (
    <main className={styles.page}>
      <PageHeader
        title={texts.settings.title}
        start={
          <IconButton
            icon={ChevronLeft}
            ariaLabel={texts.common.back}
            variant="highlighted"
            onClick={goBack}
          />
        }
      />
      <div className={layoutStyles.stackOfCards}>
        <AppSettings />
        <AccountSettings>{children}</AccountSettings>
        <AboutSettings />
        <LeaveSettings />
        <p className={styles.legal}>{texts.home.legal}</p>
      </div>
    </main>
  )
}
