const RUNS = 'actions/workflows/ci.yml/runs'
const TESTED_DOCUMENTS = new Set(['docs/access-matrix.md'])
const LONGEST_COMPARISON = 300

function readerOf({ repository, token, fetch }) {
  return async (path) => {
    const address = `https://api.github.com/repos/${repository}/${path}`
    const response = await fetch(address, { headers: { Authorization: `Bearer ${token}` } })
    if (!response.ok) throw new Error(`${address} answered ${response.status}.`)
    return response.json()
  }
}

export async function findGreenRun({ repository, commit, token, fetch = globalThis.fetch }) {
  const read = readerOf({ repository, token, fetch })

  async function hasSameContent(merged, last) {
    const [{ tree }, missing] = await Promise.all([
      read(`git/commits/${last}`),
      read(`compare/${last}...${merged.parents[0].sha}`),
    ])
    return tree.sha === merged.tree.sha && missing.ahead_by === 0
  }

  const pulls = await read(`commits/${commit}/pulls`)
  const pull = pulls.find(
    ({ merge_commit_sha: merge, head }) => merge === commit && head.repo?.full_name === repository,
  )
  if (pull === undefined) return undefined

  const last = pull.head.sha
  if (!(await hasSameContent(await read(`git/commits/${commit}`), last))) return undefined

  const search = new URLSearchParams({ head_sha: last, event: 'pull_request', status: 'success' })
  const { workflow_runs: runs } = await read(`${RUNS}?${search}`)
  return runs[0]?.html_url
}

const isDocument = (path) => path.endsWith('.md') && !TESTED_DOCUMENTS.has(path)

export async function changesOnlyDocuments({
  repository,
  branch,
  commit,
  token,
  fetch = globalThis.fetch,
}) {
  const read = readerOf({ repository, token, fetch })
  const search = new URLSearchParams({ branch, event: 'push', status: 'success', per_page: '1' })
  const { workflow_runs: runs } = await read(`${RUNS}?${search}`)
  if (runs.length === 0) return false

  const { status, files } = await read(`compare/${runs[0].head_sha}...${commit}`)
  if (status !== 'ahead' || files.length >= LONGEST_COMPARISON) return false
  return files.every(({ filename, previous_filename: previous = filename }) =>
    [filename, previous].every(isDocument),
  )
}
