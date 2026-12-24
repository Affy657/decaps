import { isNewer } from './release-rules.mjs'

export const REGION = 'europe-west1'
export const API_SERVICE = 'decaps-api'
export const MIGRATION_JOB = 'decaps-migrate'
export const ERASURE_JOB = 'decaps-erase-expired'
export const IMAGE_REPOSITORY = 'decaps'

const LATEST = 'TRAFFIC_TARGET_ALLOCATION_TYPE_LATEST'
const REVISION = 'TRAFFIC_TARGET_ALLOCATION_TYPE_REVISION'
const CANDIDATE = 'candidate'

export const ALL_TRAFFIC_TO_LATEST = [{ type: LATEST, percent: 100 }]

export function goesBack(requested, online) {
  return online !== undefined && isNewer(online, requested)
}

function servingRevision({ latestReadyRevision, trafficStatuses }) {
  const serving = trafficStatuses.find(({ percent }) => percent === 100)
  return serving?.revision ?? latestReadyRevision.split('/').at(-1)
}

export function withCandidate(service, image) {
  const template = structuredClone(service.template)
  delete template.revision
  template.containers[0].image = image
  return {
    template,
    traffic: [
      { type: REVISION, revision: servingRevision(service), percent: 100 },
      { type: LATEST, percent: 0, tag: CANDIDATE },
    ],
  }
}

export function withImage(job, image) {
  const next = structuredClone(job)
  next.template.template.containers[0].image = image
  return next
}

export function candidateAddress({ trafficStatuses }) {
  const address = trafficStatuses.find(({ tag }) => tag === CANDIDATE)?.uri
  if (address === undefined) throw new Error('Cloud Run gave no address to the new version.')
  return address
}

export function webLabel(version) {
  return version.replaceAll('.', '-')
}

export function publishedVersion({ version }) {
  return version?.labels?.version?.replaceAll('-', '.')
}

export function finalizedWebVersion(versions, version) {
  return versions.find(
    ({ labels, status }) => status === 'FINALIZED' && labels?.version === webLabel(version),
  )?.name
}
