import { PanelBottom } from 'lucide-react'
import { useState } from 'react'
import { matchPath, useLocation } from 'react-router'
import { SettingsToggle } from '@/features/account/SettingsRow'
import {
  giveBottomBarItsColor,
  isBottomBarBrown,
  paintBottomBarBrown,
} from '@/shared/bottomBarColor'
import { beerPath, FRIENDS_PAGES, SERIES_PAGES, TAB_PAGES } from '@/shared/paths'

const PAGES_WITH_BAR = [...TAB_PAGES, ...SERIES_PAGES, ...FRIENDS_PAGES, beerPath(':beer')]

export function BottomBarTrial({ label }: { readonly label: string }) {
  const { pathname } = useLocation()
  const [isBrown, setIsBrown] = useState(isBottomBarBrown)
  if (!PAGES_WITH_BAR.some((page) => matchPath(page, pathname) !== null)) return null

  const change = (wantsBrown: boolean) => {
    if (wantsBrown) paintBottomBarBrown()
    else giveBottomBarItsColor()
    setIsBrown(wantsBrown)
  }
  return <SettingsToggle icon={PanelBottom} label={label} on={isBrown} onChange={change} />
}
