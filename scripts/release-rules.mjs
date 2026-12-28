const HEADINGS = { added: 'Added', changed: 'Changed', fixed: 'Fixed', removed: 'Removed' }
const NEWS_KINDS = ['added', 'changed', 'fixed']
const LANGUAGES = ['fr', 'en']
const CHANGE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/
const FORBIDDEN_TYPOGRAPHY = /[\u2013\u2014\u00b7\u2190-\u21ff]/
const PULL_REQUEST_SUFFIX = / \(#\d+\)$/
const VERSION = /^(\d+)\.(\d+)\.(\d+)$/

function checkFields(value, allowed) {
  const unknown = Object.keys(value).find((field) => !allowed.includes(field))
  if (unknown !== undefined) throw new Error(`"${unknown}" is not read.`)
}

function checkText(value, field) {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`${field} is missing.`)
  if (value.includes('\n')) throw new Error(`${field} takes a single line.`)
  if (FORBIDDEN_TYPOGRAPHY.test(value)) {
    throw new Error(`${field} has a dash, a middle dot or an arrow that the project does not use.`)
  }
}

function checkNews(news, kind) {
  for (const language of LANGUAGES) checkText(news?.[language], `news.${language}`)
  checkFields(news, LANGUAGES)
  if (!NEWS_KINDS.includes(kind)) throw new Error('What a member no longer finds is "changed".')
}

function parseChange(content) {
  const change = JSON.parse(content)
  checkFields(change, ['kind', 'changelog', 'news'])
  if (!Object.hasOwn(HEADINGS, change.kind)) {
    throw new Error(`kind is one of ${Object.keys(HEADINGS).join(', ')}.`)
  }
  checkText(change.changelog, 'changelog')
  if (change.news !== undefined) checkNews(change.news, change.kind)
  return change
}

export function readChange(name, content) {
  if (!CHANGE_FILE.test(name)) throw new Error(`${name} is not a name like raise-a-glass.json.`)
  try {
    return parseChange(content)
  } catch (cause) {
    throw new Error(`${name}: ${cause instanceof Error ? cause.message : String(cause)}`, { cause })
  }
}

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

export function nextVersion(current, changes) {
  if (changes.length === 0) throw new Error('Nothing to release: no change is waiting.')
  const [major, minor, patch] = parseVersion(current)
  const hasNovelty = changes.some(({ kind }) => kind === 'added')
  return hasNovelty ? `${major}.${minor + 1}.0` : `${major}.${minor}.${patch + 1}`
}

function describeChanges(changes) {
  return Object.entries(HEADINGS).flatMap(([kind, heading]) => {
    const entries = changes.filter((change) => change.kind === kind)
    if (entries.length === 0) return []
    return [`### ${heading}`, entries.map(({ changelog }) => `- ${changelog}`).join('\n')]
  })
}

export function releaseChangelog(changelog, changes, { version, date }) {
  if (changelog.includes(`## [${version}]`)) {
    throw new Error(`Version ${version} is already in the changelog.`)
  }
  const start = changelog.indexOf('## [')
  const [introduction, history] =
    start === -1 ? [changelog, ''] : [changelog.slice(0, start), changelog.slice(start)]
  const section = [`## [${version}] - ${date}`, ...describeChanges(changes)].join('\n\n')
  return [`${introduction}${section}\n`, history].filter((part) => part !== '').join('\n')
}

export function releaseNews({ versions }, changes, { version, date }) {
  const told = changes.filter(({ news }) => news !== undefined)
  if (told.length === 0) {
    throw new Error('No change has news for the members: write at least one.')
  }
  const newsOf = (kind) => told.filter((change) => change.kind === kind).map(({ news }) => news)
  const byKind = Object.fromEntries(NEWS_KINDS.map((kind) => [kind, newsOf(kind)]))
  return { versions: [{ version, date, ...byKind }, ...versions] }
}

export function releaseNotes(changelog, version) {
  const notes = sectionAfter(changelog, `## [${version}]`)
  if (notes === null) throw new Error(`Version ${version} is not in the changelog.`)
  return notes
}

export function checkNothingWaits(waiting) {
  if (waiting.length === 0) return
  throw new Error(
    `The version holds changes without their line: ${waiting.join(', ')}. Prepare it again.`,
  )
}

export function isReleaseOf(subject, version) {
  return subject.replace(PULL_REQUEST_SUFFIX, '') === `chore(release): ${version}`
}

export function findReleaseCommit(history, version) {
  const release = history
    .split('\n')
    .map((line) => ({ commit: line.split(' ', 1)[0], subject: line.slice(line.indexOf(' ') + 1) }))
    .find(({ subject }) => isReleaseOf(subject, version))
  if (release === undefined) throw new Error(`The release of ${version} is not on master.`)
  return release.commit
}
