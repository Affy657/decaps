import { Laptop, MonitorSmartphone, Smartphone, Tablet, type LucideIcon } from 'lucide-react'
import type { DeviceSystem, OwnSession } from '@/shared/api/client'
import type { PageTexts } from '@/shared/i18n/pageTexts'

const ICONS: Record<DeviceSystem, LucideIcon> = {
  iphone: Smartphone,
  android: Smartphone,
  ipad: Tablet,
  macOrIpad: Laptop,
  mac: Laptop,
  windows: Laptop,
  chromeOs: Laptop,
  linux: Laptop,
}

type Device = Pick<OwnSession, 'system' | 'browser'>

export const deviceIcon = ({ system }: Device) =>
  system === null ? MonitorSmartphone : ICONS[system]

export function deviceName({ system, browser }: Device, texts: PageTexts['devices']): string {
  const known = [system && texts.systems[system], browser && texts.browsers[browser]]
  return known.filter((name) => name !== null).join(', ') || texts.unknown
}

export function pastDay(day: string, now: Date): Date {
  const noon = new Date(`${day}T12:00:00`)
  return noon > now ? now : noon
}
