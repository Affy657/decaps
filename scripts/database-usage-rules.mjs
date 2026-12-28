const SECONDS_IN_AN_HOUR = 3600
const METRIC = 'custom.googleapis.com/database/compute_hours'

export function hoursUsed(answer) {
  const seconds = answer.project?.compute_time_seconds
  if (!Number.isFinite(seconds))
    throw new Error('Neon answered without compute_time_seconds, so the hours used are unknown.')
  return seconds / SECONDS_IN_AN_HOUR
}

export function measureOf({ hours, project, time }) {
  return {
    timeSeries: [
      {
        metric: { type: METRIC },
        resource: { type: 'global', labels: { project_id: project } },
        points: [{ interval: { endTime: time.toISOString() }, value: { doubleValue: hours } }],
      },
    ],
  }
}
