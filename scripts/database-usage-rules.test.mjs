import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { hoursUsed, measureOf } from './database-usage-rules.mjs'

const projectWith = (compute_time_seconds) => ({ project: { compute_time_seconds } })

describe('hours used by the database', () => {
  it('counts in hours what Neon counts in seconds', () => {
    assert.equal(hoursUsed(projectWith(10_800)), 3)
  })

  it('accepts a month that has just begun', () => {
    assert.equal(hoursUsed(projectWith(0)), 0)
  })

  for (const answer of [{}, { project: {} }, projectWith(null), projectWith('3')]) {
    it(`refuses ${JSON.stringify(answer)}, which gives no measure`, () => {
      assert.throws(() => hoursUsed(answer), /compute_time_seconds/)
    })
  }
})

describe('measure sent to the alerts', () => {
  it('gives the hours of the project at that moment', () => {
    const measure = measureOf({
      hours: 71.5,
      project: 'decaps-test',
      time: new Date('2027-01-20T06:00:00Z'),
    })

    assert.deepEqual(measure, {
      timeSeries: [
        {
          metric: { type: 'custom.googleapis.com/database/compute_hours' },
          resource: { type: 'global', labels: { project_id: 'decaps-test' } },
          points: [
            { interval: { endTime: '2027-01-20T06:00:00.000Z' }, value: { doubleValue: 71.5 } },
          ],
        },
      ],
    })
  })
})
