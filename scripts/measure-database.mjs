import { measuresOf, usageOf } from './database-usage-rules.mjs'

const { GCP_PROJECT_ID, GOOGLE_OAUTH_ACCESS_TOKEN, NEON_API_KEY, NEON_PROJECT_ID } = process.env

async function ask(address, token, content) {
  const response = await fetch(address, {
    method: content ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: content && JSON.stringify(content),
  })
  if (!response.ok) throw new Error(`${address} answered ${response.status}.`)
  return response.json()
}

const answer = await ask(
  `https://console.neon.tech/api/v2/projects/${NEON_PROJECT_ID}`,
  NEON_API_KEY,
)
const usage = usageOf(answer)
await ask(
  `https://monitoring.googleapis.com/v3/projects/${GCP_PROJECT_ID}/timeSeries`,
  GOOGLE_OAUTH_ACCESS_TOKEN,
  measuresOf({ usage, project: GCP_PROJECT_ID, time: new Date() }),
)
console.log(`${usage.hours.toFixed(1)} hours used this month, out of the 100 of the free plan`)
console.log(`${usage.gigabytes.toFixed(2)} GB sent this month, out of the 5 of the free plan`)
