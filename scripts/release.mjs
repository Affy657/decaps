import { readFileSync, writeFileSync } from 'node:fs'
import { isNewer, nextVersion, releaseChangelog } from './release-rules.mjs'

const CHANGELOG = 'CHANGELOG.md'
const MANIFEST = 'package.json'

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const changelog = readFileSync(CHANGELOG, 'utf8')
const [requested] = process.argv.slice(2)
const version = requested ?? nextVersion(manifest.version, changelog)

if (!isNewer(version, manifest.version)) {
  throw new Error(`${version} does not come after ${manifest.version}.`)
}

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })
writeFileSync(CHANGELOG, releaseChangelog(changelog, version, today))
writeFileSync(MANIFEST, `${JSON.stringify({ ...manifest, version }, null, 2)}\n`)

console.log(`Ready: commit "chore(release): ${version}", merge it, then run the Release workflow.`)
