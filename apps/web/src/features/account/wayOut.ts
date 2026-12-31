import { isApplePhone } from '@/shared/applePhone'
import { userAgent } from '@/shared/userAgent'

const APPS = [
  { name: 'Threads', mark: /Barcelona/, scheme: 'barcelona' },
  { name: 'Instagram', mark: /Instagram/, scheme: 'instagram' },
  { name: 'Messenger', mark: /Messenger|Orca-Android/ },
  { name: 'Facebook', mark: /FBAN|FBAV|FB_IAB/ },
  { name: 'Snapchat', mark: /Snapchat/ },
  { name: 'TikTok', mark: /BytedanceWebview|musical_ly/ },
  { name: 'LinkedIn', mark: /LinkedInApp/ },
] as const

const thisApp = () => {
  const browser = userAgent()
  return APPS.find(({ mark }) => mark.test(browser))
}

export const embeddingApp = () => thisApp()?.name ?? null

export function wayOutTo(address: string): string {
  const { protocol, host, pathname, search } = new URL(address)
  if (!isApplePhone()) {
    return `intent://${host}${pathname}${search}#Intent;scheme=${protocol.slice(0, -1)};end`
  }
  const app = thisApp()
  return app !== undefined && 'scheme' in app
    ? `${app.scheme}://extbrowser/?url=${encodeURIComponent(address)}`
    : `x-safari-${address}`
}
