import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { PropsWithChildren } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { keepCopy, readCopy } from '@/shared/api/copies'
import { keepComparedPrices, readComparedPrices } from '@/shared/comparedPrices'
import { EMPTY_LOG, keepDrinkLog, readDrinkLog } from '@/shared/drinkLog'
import { readRecentBeers, rememberBeer } from '@/shared/recentBeers'
import { areStrikesKnown, rememberStrikes } from '@/shared/strikesKnown'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { isProfile } from './copiedProfile'
import { useOpenSession } from './useOpenSession'
import { useCreateProfile, useEditProfile, useSignOut } from './useProfile'

const COLLECTION_KEY = ['collection']

function clientOfTheLastMember() {
  const client = new QueryClient()
  client.setQueryData(COLLECTION_KEY, ['a beer'])
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return { client, wrapper }
}

afterEach(() => {
  forgetNotifyingPhone()
  localStorage.clear()
})

describe('what the phone knows of a member', () => {
  it('goes away when they sign out', async () => {
    stubApi({ 'DELETE /auth/sessions': () => new Response(null, { status: 204 }) })
    const { client, wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useSignOut, { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(client.getQueryData(COLLECTION_KEY)).toBeUndefined()
    expect(client.getQueryData(['profile'])).toBeNull()
  })

  it('forgets what the calculators kept when they sign out', async () => {
    keepDrinkLog({ weight: 70, drinks: [] })
    rememberBeer('postiche bottle33')
    keepComparedPrices([{ name: null, centiliters: 50, alcoholByVolume: 8.6, price: 1.3 }])
    stubApi({ 'DELETE /auth/sessions': () => new Response(null, { status: 204 }) })
    const { wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useSignOut, { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(readDrinkLog()).toEqual(EMPTY_LOG)
    expect(readRecentBeers()).toEqual([])
    expect(readComparedPrices()).toEqual([])
  })

  it('warns the next member about strikes again', async () => {
    rememberStrikes()
    stubApi({ 'DELETE /auth/sessions': () => new Response(null, { status: 204 }) })
    const { wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useSignOut, { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(areStrikesKnown()).toBe(false)
  })

  it('erases the copies of the phone when they sign out', async () => {
    keepCopy('profile', SAMPLE_PROFILE)
    keepCopy('collection', ['a beer'])
    stubApi({ 'DELETE /auth/sessions': () => new Response(null, { status: 204 }) })
    const { wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useSignOut, { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(localStorage).toHaveLength(0)
  })

  it('keeps a copy of the profile as they last changed it', async () => {
    const edited = { ...SAMPLE_PROFILE, description: 'Les ambrées d’abord.' }
    stubApi({ 'PATCH /me': () => Response.json(edited) })
    const { client, wrapper } = clientOfTheLastMember()
    client.setQueryData(['profile'], SAMPLE_PROFILE)
    const { result } = renderHook(useEditProfile, { wrapper })
    act(() => result.current.mutate({ description: edited.description }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(readCopy('profile', isProfile)?.data).toEqual(edited)
  })

  it('takes the notifications along when they sign out', async () => {
    const { subscription } = stubNotifyingPhone({ permission: 'granted', subscribed: true })
    stubApi({ 'DELETE /auth/sessions': () => new Response(null, { status: 204 }) })
    const { wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useSignOut, { wrapper })
    act(() => result.current.mutate())
    await waitFor(() => expect(subscription.unsubscribe).toHaveBeenCalledOnce())
  })

  it('goes away when someone else signs in', async () => {
    stubApi({
      'POST /auth/sessions': () => Response.json({ profileNeeded: false }),
      'GET /me': () => Response.json(SAMPLE_PROFILE),
    })
    const { client, wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useOpenSession, { wrapper })
    act(() =>
      result.current.mutate({ email: 'prenom@exemple.fr', code: '123456', screenKey: null }),
    )
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(client.getQueryData(COLLECTION_KEY)).toBeUndefined()
  })

  it('goes away when a new member creates a profile', async () => {
    stubApi({ 'POST /me': () => Response.json(SAMPLE_PROFILE) })
    const { client, wrapper } = clientOfTheLastMember()
    const { result } = renderHook(useCreateProfile, { wrapper })
    const { username, badgeColor, language } = SAMPLE_PROFILE
    act(() => result.current.mutate({ username, badgeColor, language, adultConfirmed: true }))
    await waitFor(() => expect(client.getQueryData(['profile'])).toEqual(SAMPLE_PROFILE))
    expect(client.getQueryData(COLLECTION_KEY)).toBeUndefined()
  })
})
