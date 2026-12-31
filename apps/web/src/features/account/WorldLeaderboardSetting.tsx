import { useQueryClient } from '@tanstack/react-query'
import { Trophy } from 'lucide-react'
import { WORLD_KEY } from '@/shared/api/friendKeys'
import { useTexts } from '@/shared/i18n/useTexts'
import { Problem } from '@/shared/page/Problem'
import { SettingsToggle } from '@/shared/page/SettingsRow'
import { useEditProfile, useProfile } from './useProfile'

export function WorldLeaderboardSetting() {
  const { settings } = useTexts()
  const queryClient = useQueryClient()
  const { data: profile } = useProfile()
  const { mutate, isPending, variables, error } = useEditProfile()
  if (!profile) return null
  const change = (inWorldLeaderboard: boolean) =>
    mutate(
      { inWorldLeaderboard },
      { onSettled: () => void queryClient.invalidateQueries({ queryKey: WORLD_KEY }) },
    )
  return (
    <>
      <SettingsToggle
        icon={Trophy}
        label={settings.worldLeaderboard}
        on={(isPending ? variables.inWorldLeaderboard : null) ?? profile.inWorldLeaderboard}
        onChange={change}
      />
      <Problem error={error} />
    </>
  )
}
