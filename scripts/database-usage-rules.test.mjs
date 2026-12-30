import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { measuresOf, usageOf } from './database-usage-rules.mjs'

const projectWith = (usage) => ({
  project: { compute_time_seconds: 0, data_transfer_bytes: 0, ...usage },
})

const sent = (type, doubleValue) => ({
  metric: { type },
  resource: { type: 'global', labels: { project_id: 'decaps-test' } },
  points: [{ interval: { endTime: '2027-01-20T06:00:00.000Z' }, value: { doubleValue } }],
})

describe('what the database used this month', () => {
  it('counts in hours and in gigabytes what Neon counts in seconds and in bytes', () => {
    assert.deepEqual(
      usageOf(projectWith({ compute_time_seconds: 10_800, data_transfer_bytes: 1_500_000_000 })),
      { hours: 3, gigabytes: 1.5 },
    )
  })

  it('accepts a month that has just begun', () => {
    assert.deepEqual(usageOf(projectWith({})), { hours: 0, gigabytes: 0 })
  })

  it('refuses an answer without a project', () => {
    assert.throws(() => usageOf({}), /compute_time_seconds/)
  })

  for (const field of ['compute_time_seconds', 'data_transfer_bytes']) {
    for (const value of [undefined, null, '3']) {
      it(`refuses ${field} when it is ${value}, which gives no measure`, () => {
        assert.throws(() => usageOf(projectWith({ [field]: value })), new RegExp(field))
      })
    }
  }
})

describe('measures sent to the alerts', () => {
  it('gives the hours and the gigabytes of the project at that moment', () => {
    const measures = measuresOf({
      usage: { hours: 71.5, gigabytes: 3.6 },
      project: 'decaps-test',
      time: new Date('2027-01-20T06:00:00Z'),
    })

    assert.deepEqual(measures, {
      timeSeries: [
        sent('custom.googleapis.com/database/compute_hours', 71.5),
        sent('custom.googleapis.com/database/sent_gigabytes', 3.6),
      ],
    })
  })
})
