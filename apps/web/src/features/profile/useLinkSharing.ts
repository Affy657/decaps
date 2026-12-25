import { useMutation } from '@tanstack/react-query'
import { vibrate } from '@/shared/feedback/vibrations'
import { useTexts } from '@/shared/i18n/useTexts'

export const canShare = () => typeof navigator.share === 'function'

export function useLinkSharing(address: string) {
  const { common } = useTexts()
  const copying = useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.clipboard.writeText(address),
    onSuccess: () => vibrate('success'),
  })
  const sharing = useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.share({ title: common.appName, url: address }),
  })
  return { copying, sharing }
}
