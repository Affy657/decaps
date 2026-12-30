import type { ReactNode } from 'react'
import { Screen } from '@/features/friends/Screen'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import type { Explanation } from '@/shared/components/InfoBubble/InfoBubble'
import { SectionTabs } from '@/shared/components/SectionTabs/SectionTabs'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'

type SeriesScreenProps = {
  readonly info: Explanation
  readonly children: ReactNode
}

export function SeriesScreen({ info, children }: SeriesScreenProps) {
  const { map, series, wishes } = useTexts()
  return (
    <Screen title={series.title} info={info} aside={<NotificationBell />}>
      <SectionTabs
        ariaLabel={series.title}
        tabs={[
          { to: PATHS.series, name: series.title },
          { to: PATHS.breweries, name: map.title },
          { to: PATHS.wishes, name: wishes.card },
        ]}
      />
      {children}
    </Screen>
  )
}
