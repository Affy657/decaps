const ENTRY_SCRIPT = /<script type="module"[^>]* src="([^"]+)"/
const EVERY_ADDRESS = '**'
const NOT_KEPT = { 'Cache-Control': 'no-cache' }
const SECURE_CONNECTION = 'Strict-Transport-Security'
const APP_ROOT = '<div id="root">'

export function siteAnswers(config, version) {
  const protections = config.headers.find(({ glob }) => glob === EVERY_ADDRESS).headers
  const page = { status: 200, text: APP_ROOT, headers: { ...protections, ...NOT_KEPT } }
  return [
    { path: '/', ...page },
    { path: '/app', ...page },
    { path: '/legal', ...page },
    { path: '/privacy', ...page },
    { path: '/nobody.here', status: 404, text: APP_ROOT, headers: protections },
    { path: '/sw.js', status: 200, headers: NOT_KEPT },
    { path: '/api/health', status: 200, text: version },
    { path: '/api/health/ready', status: 200 },
    { path: '/.well-known/oauth-authorization-server', status: 200, text: '"issuer"' },
    { path: '/.well-known/oauth-protected-resource/api/mcp', status: 200, text: '"resource"' },
    { path: '/api/nowhere', status: 401, headers: { 'Cache-Control': 'no-store' } },
  ]
}

export const entryScript = (page) => ENTRY_SCRIPT.exec(page)?.[1]

export const scriptAnswer = (path, version) => ({
  path,
  status: 200,
  text: version,
  headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
})

const securedFor = (header) => Number(/max-age=(\d+)/.exec(header)?.[1] ?? 0)

const isEnough = (name, wanted, sent) =>
  sent === wanted || (name === SECURE_CONNECTION && securedFor(sent) >= securedFor(wanted))

function headerProblem(name, wanted, sent) {
  if (sent === null) return `sends no ${name}`
  return isEnough(name, wanted, sent) ? undefined : `sends ${name}: ${sent} instead of ${wanted}`
}

export function answerProblems({ path, status, text = '', headers = {} }, answer) {
  if (answer.error !== undefined) return [`${path} does not answer: ${answer.error}`]
  if (answer.status !== status) return [`${path} answers ${answer.status} instead of ${status}`]
  return [
    answer.text.includes(text) ? undefined : `does not hold ${text}`,
    ...Object.entries(headers).map(([name, wanted]) =>
      headerProblem(name, wanted, answer.headers.get(name)),
    ),
  ]
    .filter((problem) => problem !== undefined)
    .map((problem) => `${path} ${problem}`)
}
