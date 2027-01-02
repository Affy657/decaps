import { setTimeout as wait } from 'node:timers/promises'

const PAUSE = 5000
const FAILED_READS = 15
const BRANCH = 'master'
const API_VERSION = '2022-11-28'

export function createWorkflows({
  repository,
  token,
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
    try {
      return await request('GET', `runs/${run}`)
    } catch (cause) {
      if (triesLeft === 1) throw cause
      await pause(PAUSE)
      return readRun(run, triesLeft - 1)
    }
  }

  async function waitFor(run) {
    const { status, conclusion, name, html_url: page } = await readRun(run)
    if (status !== 'completed') {
      await pause(PAUSE)
      await waitFor(run)
      return
    }
    if (conclusion !== 'success') throw new Error(`${name} ended with ${conclusion}: ${page}`)
  }

  async function start(workflow, inputs = {}) {
    const { workflow_run_id: run, html_url: page } = await request(
      'POST',
      `workflows/${workflow}/dispatches`,
      { ref: BRANCH, inputs, return_run_details: true },
    )
    log(`${workflow}: ${page}`)
    return run
  }

  return { start, waitFor }
}
