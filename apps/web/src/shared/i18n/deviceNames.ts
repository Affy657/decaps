import type { Browser, DeviceSystem, PasskeyManager } from '../api/client'

export const systemNames = {
  iphone: 'iPhone',
  ipad: 'iPad',
  mac: 'Mac',
  android: 'Android',
  windows: 'Windows',
  chromeOs: 'ChromeOS',
  linux: 'Linux',
} satisfies Record<Exclude<DeviceSystem, 'macOrIpad'>, string>

export const passkeyManagerNames = {
  windowsHello: 'Windows Hello',
  onePassword: '1Password',
  bitwarden: 'Bitwarden',
  dashlane: 'Dashlane',
  samsungPass: 'Samsung Pass',
  protonPass: 'Proton Pass',
  keePassXc: 'KeePassXC',
} satisfies Partial<Record<PasskeyManager, string>>

export const browserNames: Readonly<Record<Browser, string>> = {
  safari: 'Safari',
  chrome: 'Chrome',
  firefox: 'Firefox',
  edge: 'Edge',
  opera: 'Opera',
  samsungInternet: 'Samsung Internet',
}
