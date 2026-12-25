import { afterEach, describe, expect, it } from 'vitest'
import { stubApi } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { keepNotifications, leaveNotifications } from './deviceNotifications'

const empty = () => new Response(null, { status: 204 })

afterEach(forgetNotifyingPhone)

describe('keepNotifications', () => {
  it('gives the address of the phone again, which a browser may have changed', async () => {
    stubNotifyingPhone({ permission: 'granted', subscribed: true })
    const requests = stubApi({ 'PUT /me/device': empty })
    await keepNotifications()
    expect(requests).toEqual([
      {
        route: 'PUT /me/device',
        body: {
          address: 'https://web.push.apple.com/device',
          publicKey: 'public-key',
          secret: 'secret',
        },
      },
    ])
  })

  it('asks nothing of a phone without notifications', async () => {
    const requests = stubApi({})
    await keepNotifications()
    stubNotifyingPhone()
    await keepNotifications()
    expect(requests).toEqual([])
  })

  it('leaves the app alone when the server does not answer', async () => {
    stubNotifyingPhone({ permission: 'granted', subscribed: true })
    stubApi({})
    await expect(keepNotifications()).resolves.toBeUndefined()
  })
})

describe('leaveNotifications', () => {
  it('takes the address of the phone back', async () => {
    const { subscription } = stubNotifyingPhone({ permission: 'granted', subscribed: true })
    await leaveNotifications()
    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
  })

  it('lets the member leave even when the phone refuses', async () => {
    const { subscription } = stubNotifyingPhone({ permission: 'granted', subscribed: true })
    subscription.unsubscribe.mockRejectedValue(new Error('refused'))
    await expect(leaveNotifications()).resolves.toBeUndefined()
  })
})
