const SECONDS_IN_AN_HOUR = 3600
const BYTES_IN_A_GIGABYTE = 1_000_000_000
const HOURS_METRIC = 'custom.googleapis.com/database/compute_hours'
const GIGABYTES_METRIC = 'custom.googleapis.com/database/sent_gigabytes'

function readNumber(answer, field) {
  const value = answer.project?.[field]
  if (!Number.isFinite(value))
    throw new TypeError(`Neon answered without ${field}, so what the database used is unknown.`)
  return value
}

export function usageOf(answer) {
  return {
    hours: readNumber(answer, 'compute_time_seconds') / SECONDS_IN_AN_HOUR,
    gigabytes: readNumber(answer, 'data_transfer_bytes') / BYTES_IN_A_GIGABYTE,
  }
}

export function measuresOf({ usage, project, time }) {
  const measureOf = (type, doubleValue) => ({
    metric: { type },
    resource: { type: 'global', labels: { project_id: project } },
    points: [{ interval: { endTime: time.toISOString() }, value: { doubleValue } }],
  })
  return {
    timeSeries: [
      measureOf(HOURS_METRIC, usage.hours),
      measureOf(GIGABYTES_METRIC, usage.gigabytes),
    ],
  }
}
