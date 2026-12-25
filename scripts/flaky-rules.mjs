import { stripVTControlCharacters } from 'node:util'

const FLAKY_TITLE = /^ {2}\d+ flaky$/
const TEST_LINE = /^ {4}\[/
const RULER = '──'

export function findFlakyTests(output) {
  const lines = stripVTControlCharacters(output).split('\n')
  const start = lines.findIndex((line) => FLAKY_TITLE.test(line))
  if (start === -1) return []
  const following = lines.slice(start + 1)
  const end = following.findIndex((line) => !TEST_LINE.test(line))
  return following
    .slice(0, end === -1 ? following.length : end)
    .map((line) => line.split(RULER, 1)[0].trim())
}

export function describeFlakyTest(name, { onGitHub }) {
  return onGitHub ? `::warning title=Flaky test::${name.replaceAll('%', '%25')}` : `FLAKY ${name}`
}
