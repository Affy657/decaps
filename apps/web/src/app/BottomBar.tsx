import { clsx } from 'clsx'
import { LayoutGrid, Package, ScanBarcode, User, Users, type LucideIcon } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { Cap } from '@/shared/components/Cap/Cap'
import { useTexts } from '@/shared/i18n/useTexts'
import { FRIENDS_PAGES, PATHS, SERIES_PAGES } from '@/shared/paths'
import styles from './BottomBar.module.css'

type TabProps = {
  readonly pages: readonly [string, ...string[]]
  readonly icon: LucideIcon
  readonly children: string
}

function Tab({ pages, icon: Icon, children }: TabProps) {
  const { pathname } = useLocation()
  const [first] = pages
  const isCurrent = pages.some((page) => pathname === page || pathname.startsWith(`${page}/`))
  return (
    <Link
      to={first}
      className={clsx(styles.tab, isCurrent && styles.current)}
      aria-current={isCurrent ? 'page' : undefined}
    >
      <span className={styles.mark}>
        <Icon className={styles.icon} aria-hidden="true" />
      </span>
      {children}
    </Link>
  )
}

export function BottomBar() {
  const { navigation } = useTexts()
  return (
    <nav className={styles.bar} aria-label={navigation.label}>
      <div className={styles.tabs}>
        <div className={styles.side}>
          <Tab pages={[PATHS.collection]} icon={LayoutGrid}>
            {navigation.collection}
          </Tab>
          <Tab pages={SERIES_PAGES} icon={Package}>
            {navigation.series}
          </Tab>
        </div>
        <Link to={PATHS.scan} className={styles.scan}>
          <Cap tone="accent">
            <ScanBarcode className={styles.scanIcon} aria-hidden="true" />
            <span className={styles.scanLabel}>{navigation.scan}</span>
          </Cap>
        </Link>
        <div className={styles.side}>
          <Tab pages={FRIENDS_PAGES} icon={Users}>
            {navigation.friends}
          </Tab>
          <Tab pages={[PATHS.profile]} icon={User}>
            {navigation.profile}
          </Tab>
        </div>
      </div>
    </nav>
  )
}
