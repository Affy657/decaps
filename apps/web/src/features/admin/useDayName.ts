import { useTexts } from '@/shared/i18n/useTexts'

export function useDayName(readAt: number): (moment: string) => string {
  const { activity } = useTexts()
  return (moment) => activity.day(new Date(moment), new Date(readAt))
}
