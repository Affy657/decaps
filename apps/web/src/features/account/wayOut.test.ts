import { afterEach, describe, expect, it, vi } from 'vitest'
import { embeddingApp, wayOutTo } from './wayOut'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) Chrome/140.0 Mobile'
const ADDRESS = 'https://decaps.example/Lucas?invitation=a%2Bb'

const openedWith = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)

describe('the way out of the browser of an app', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each([
    [`${IPHONE} Instagram 390.0`, 'Instagram'],
    [`${IPHONE} Instagram 390.0 [FBAN/FBIOS;IABMV/1]`, 'Instagram'],
    [`${IPHONE} Barcelona 380.0`, 'Threads'],
    [`${IPHONE} [FBAN/MessengerForiOS;FBAV/500.0]`, 'Messenger'],
    [`${ANDROID} [FB_IAB/Orca-Android;FBAV/500.0]`, 'Messenger'],
    [`${IPHONE} [FBAN/FBIOS;FBAV/500.0]`, 'Facebook'],
    [`${ANDROID} [FB_IAB/FB4A;FBAV/500.0]`, 'Facebook'],
    [`${IPHONE} Snapchat/13.0`, 'Snapchat'],
    [`${IPHONE} musical_ly_40.0 BytedanceWebview`, 'TikTok'],
    [`${IPHONE} [LinkedInApp]/9.30`, 'LinkedIn'],
    [ANDROID, null],
  ])('knows the app of %s', (userAgent, app) => {
    openedWith(userAgent)
    expect(embeddingApp()).toBe(app)
  })

  it.each([
    [
      'the browser of an Android phone',
      `${ANDROID} Instagram 390.0`,
      'intent://decaps.example/Lucas?invitation=a%2Bb#Intent;scheme=https;end',
    ],
    [
      'the browser of an iPhone, from Instagram',
      `${IPHONE} Instagram 390.0`,
      'instagram://extbrowser/?url=https%3A%2F%2Fdecaps.example%2FLucas%3Finvitation%3Da%252Bb',
    ],
    [
      'the browser of an iPhone, from Threads',
      `${IPHONE} Barcelona 380.0`,
      'barcelona://extbrowser/?url=https%3A%2F%2Fdecaps.example%2FLucas%3Finvitation%3Da%252Bb',
    ],
    [
      'Safari, from another app',
      `${IPHONE} [FBAN/MessengerForiOS;FBAV/500.0]`,
      'x-safari-https://decaps.example/Lucas?invitation=a%2Bb',
    ],
  ])('opens %s with the whole address', (_, userAgent, wayOut) => {
    openedWith(userAgent)
    expect(wayOutTo(ADDRESS)).toBe(wayOut)
  })
})
