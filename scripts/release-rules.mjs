const PENDING_HEADING = '## [Unreleased]'
const NOVELTY = 'Added'
const HEADINGS = new Set([NOVELTY, 'Changed', 'Fixed', 'Removed'])
const PULL_REQUEST_SUFFIX = / \(#\d+\)$/
const ENTRY = /^- /m
const VERSION = /^(\d+)\.(\d+)\.(\d+)$/

function sectionAfter(changelog, heading) {
  const start = changelog.indexOf(heading)
  if (start === -1) return null
  const bodyStart = changelog.indexOf('\n', start) + 1
  const end = changelog.indexOf('\n## [', bodyStart - 1)
  return changelog.slice(bodyStart, end === -1 ? undefined : end).trim()
}

function parseVersion(version) {
  const match = version.match(VERSION)
  if (match === null) throw new Error(`"${version}" is not a version like 1.2.3.`)
  return match.slice(1).map(Number)
}

export function isNewer(candidate, current) {
  const next = parseVersion(candidate)
  const previous = parseVersion(current)
  const difference = next.findIndex((part, index) => part !== previous[index])
  return difference !== -1 && next[difference] > previous[difference]
}

export function nextVersion(current, changelog) {
  const pending = sectionAfter(changelog, PENDING_HEADING)
  if (pending === null) throw new Error(`The changelog has no "${PENDING_HEADING}" section.`)
  if (!ENTRY.test(pending)) throw new Error('Nothing to release: the pending section is empty.')

  const headings = [...pending.matchAll(/^### (.+)$/gm)].map(([, title]) => title.trim())
  const unknown = headings.find((title) => !HEADINGS.has(title))
  if (unknown !== undefined) throw new Error(`Unknown changelog heading "${unknown}".`)

  const [major, minor, patch] = parseVersion(current)
  return headings.includes(NOVELTY) ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`
}

export function releaseChangelog(changelog, version, date) {
  if (changelog.includes(`## [${version}]`)) {
    throw new Error(`Version ${version} is already in the changelog.`)
  }
  return changelog.replace(PENDING_HEADING, `${PENDING_HEADING}\n\n## [${version}] - ${date}`)
}

export function releaseNews(news, changelog, { version, date }) {
  const { pending, versions } = news
  const kinds = Object.entries(pending)
  if (kinds.every(([, changes]) => changes.length === 0)) {
    if (!ENTRY.test(sectionAfter(changelog, PENDING_HEADING))) return news
    throw new Error('The changelog has news for the members: write them in news.json.')
  }
  return {
    pending: Object.fromEntries(kinds.map(([kind]) => [kind, []])),
    versions: [{ version, date, ...pending }, ...versions],
  }
}

export function releaseNotes(changelog, version) {
  const notes = sectionAfter(changelog, `## [${version}]`)
  if (notes === null) throw new Error(`Version ${version} is not in the changelog.`)
  return notes
}

export function isReleaseOf(subject, version) {
  return subject.replace(PULL_REQUEST_SUFFIX, '') === `chore(release): ${version}`
}
