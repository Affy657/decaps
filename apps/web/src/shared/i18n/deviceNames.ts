import type { Browser, DeviceSystem } from '../api/client'

export const systemNames = {
  iphone: 'iPhone',
  ipad: 'iPad',
  mac: 'Mac',
  android: 'Android',
  windows: 'Windows',
  chromeOs: 'ChromeOS',
  linux: 'Linux',
} satisfies Record<Exclude<DeviceSystem, 'macOrIpad'>, string>

export const browserNames: Readonly<Record<Browser, string>> = {
  safari: 'Safari',
  chrome: 'Chrome',
  firefox: 'Firefox',
  edge: 'Edge',
  opera: 'Opera',
  samsungInternet: 'Samsung Internet',
}
