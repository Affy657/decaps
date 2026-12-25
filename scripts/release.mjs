import { readFileSync, writeFileSync } from 'node:fs'
import { isNewer, nextVersion, releaseChangelog, releaseNews } from './release-rules.mjs'

const CHANGELOG = 'CHANGELOG.md'
const MANIFEST = 'package.json'
const NEWS = 'apps/web/src/shared/i18n/news.json'

const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const changelog = readFileSync(CHANGELOG, 'utf8')
const news = JSON.parse(readFileSync(NEWS, 'utf8'))
const [requested] = process.argv.slice(2)
const version = requested ?? nextVersion(manifest.version, changelog)

if (!isNewer(version, manifest.version)) {
  throw new Error(`${version} does not come after ${manifest.version}.`)
}

const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' })
const releasedNews = releaseNews(news, changelog, { version, date: today })
const releasedChangelog = releaseChangelog(changelog, version, today)
const asJson = (content) => `${JSON.stringify(content, null, 2)}\n`

writeFileSync(NEWS, asJson(releasedNews))
writeFileSync(CHANGELOG, releasedChangelog)
writeFileSync(MANIFEST, asJson({ ...manifest, version }))

console.log(`Ready: commit "chore(release): ${version}", merge it, then run the Release workflow.`)
