import { setTimeout as wait } from 'node:timers/promises'

const PAUSE = 15_000
const FAILED_READS = 5
const BRANCH = 'master'
const API_VERSION = '2022-11-28'

export async function runWorkflow({
  repository,
  token,
  workflow,
  inputs = {},
  fetch = globalThis.fetch,
  pause = (duration) => wait(duration),
  log = console.log,
}) {
  async function request(method, path, content) {
    const response = await fetch(`https://api.github.com/repos/${repository}/actions/${path}`, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': API_VERSION },
      body: content && JSON.stringify(content),
    })
    const text = await response.text()
    if (!response.ok) throw new Error(`${response.url} answered ${response.status}: ${text}`)
    return JSON.parse(text)
  }

  async function readRun(run, triesLeft = FAILED_READS) {
    await pause(PAUSE)
    try {
      return await request('GET', `runs/${run}`)
    } catch (cause) {
      if (triesLeft === 1) throw cause
      return readRun(run, triesLeft - 1)
    }
  }

  async function waitForEnd(run) {
    const { status, conclusion } = await readRun(run)
    return status === 'completed' ? conclusion : waitForEnd(run)
  }

  const { workflow_run_id: run, html_url: page } = await request(
    'POST',
    `workflows/${workflow}/dispatches`,
    { ref: BRANCH, inputs, return_run_details: true },
  )
  log(`${workflow}: ${page}`)
  const conclusion = await waitForEnd(run)
  if (conclusion !== 'success') throw new Error(`${workflow} ended with ${conclusion}: ${page}`)
}
