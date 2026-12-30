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
  Pencil,
  Smile,
  Sparkles,
  Toolbox,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { LooseCap } from '@/features/beers/LooseCap'
import { useLooseCap } from '@/features/beers/useLooseCap'
import { Button } from '@/shared/components/Button/Button'
import { Cap } from '@/shared/components/Cap/Cap'
import { Card } from '@/shared/components/Card/Card'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { PageHeader } from '@/shared/components/PageHeader/PageHeader'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { DeleteAccount } from './DeleteAccount'
import { FeedbackSettings } from './FeedbackSettings'
import { InstallApp } from './InstallApp'
import { LanguageSetting } from './LanguageSetting'
import { NotificationSetting } from './NotificationSetting'
import { Problem } from './Problem'
import styles from './SettingsPage.module.css'
import { SettingsLink } from './SettingsRow'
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
          <Smile className={styles.smile} aria-hidden="true" />
        </Cap>
      </LooseCap>
    </div>
  )
}

export function SettingsPage({ children }: { readonly children?: ReactNode }) {
  const texts = useTexts()
  const goBack = useGoBack(PATHS.profile)
  const { data: profile } = useProfile()
  const signingOut = useSignOut()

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
      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.heading}>{texts.settings.account}</h2>
          <Card className={styles.rows}>
            <p className={styles.row}>
              <CircleUserRound className={styles.icon} aria-hidden="true" />
              {profile && texts.settings.signedInAs(profile.username)}
            </p>
            <SettingsLink icon={Pencil} label={texts.profile.edit} to={PATHS.editProfile} />
            <SettingsLink
              icon={MonitorSmartphone}
              label={texts.settings.devices}
              to={PATHS.devices}
            />
            <SettingsLink
              icon={Ban}
              label={texts.settings.blockedMembers}
              to={PATHS.blockedMembers}
            />
            <SettingsLink icon={FileDown} label={texts.settings.myData} to={PATHS.myData} />
            <LanguageSetting />
            <ThemeSetting />
            <NotificationSetting />
            <FeedbackSettings />
            <WorldLeaderboardSetting />
            <InstallApp />
            <SettingsLink icon={Toolbox} label={texts.tools.title} to={PATHS.tools} />
            {children}
          </Card>
        </section>
        <section className={styles.section}>
          <div className={styles.about}>
            <h2 className={styles.heading}>{texts.about.title}</h2>
            <HiddenGame />
          </div>
          <Card className={styles.rows}>
            <SettingsLink
              icon={Sparkles}
              label={texts.news.title}
              value={texts.news.version(import.meta.env.VITE_APP_VERSION)}
              to={PATHS.news}
            />
            <SettingsLink
              icon={MessageCircle}
              label={texts.memberFeedback.title}
              to={PATHS.feedback}
            />
            <SettingsLink icon={Lock} label={texts.about.privacy} to={PATHS.privacy} />
            <SettingsLink icon={Info} label={texts.about.legalNotice} to={PATHS.legalNotice} />
          </Card>
        </section>
        {signingOut.error !== null && (
          <Card>
            <Problem error={signingOut.error} />
          </Card>
        )}
        <Button
          variant="secondary"
          fullWidth
          loading={signingOut.isPending}
          onClick={() => signingOut.mutate()}
        >
          <LogOut className={styles.icon} aria-hidden="true" />
          {texts.settings.signOut}
        </Button>
        <DeleteAccount />
        <p className={styles.legal}>{texts.home.legal}</p>
      </div>
    </main>
  )
}
