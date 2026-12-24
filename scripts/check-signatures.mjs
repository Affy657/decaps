import { findUnverifiedCommits } from './signature-rules.mjs'

const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_TOKEN, BASE_SHA, HEAD_SHA } = process.env
const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/compare/${BASE_SHA}...${HEAD_SHA}`

const response = await fetch(url, { headers: { authorization: `Bearer ${GITHUB_TOKEN}` } })
if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${url}`)

const { commits, total_commits: total } = await response.json()
if (commits.length < total) throw new Error(`Only ${commits.length} of ${total} commits were read.`)

const problems = findUnverifiedCommits(commits)
if (problems.length > 0) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} commit(s) without a verified signature`)
  process.exit(1)
}
console.log(`${total} verified commit(s)`)
