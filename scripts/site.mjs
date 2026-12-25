import { setTimeout as wait } from 'node:timers/promises'
import { answerProblems, entryScript, scriptAnswer, siteAnswers } from './site-rules.mjs'

const PAUSE = 5000
const ATTEMPTS = 10
const ANSWER_DEADLINE = 20_000

function createReader({ address, fetch }) {
  return async (path) => {
    try {
      const response = await fetch(`${address}${path}`, {
        redirect: 'manual',
        signal: AbortSignal.timeout(ANSWER_DEADLINE),
      })
      return { status: response.status, headers: response.headers, text: await response.text() }
    } catch (cause) {
      return { error: String(cause) }
    }
  }
}

export async function waitForSite({
  address,
  version,
  config,
  fetch = globalThis.fetch,
  pause = (duration) => wait(duration),
}) {
  const read = createReader({ address, fetch })

  async function scriptProblems({ text = '' }) {
    const path = entryScript(text)
    if (path === undefined) return ['/ starts no script']
    return answerProblems(scriptAnswer(path, version), await read(path))
  }

  async function findProblems() {
    const expected = siteAnswers(config, version)
    const answers = await Promise.all(expected.map(({ path }) => read(path)))
    const problems = expected.flatMap((answer, index) => answerProblems(answer, answers[index]))
    return [...problems, ...(await scriptProblems(answers[0]))]
  }

  async function lookAgain(attemptsLeft) {
    const problems = await findProblems()
    if (problems.length === 0 || attemptsLeft === 1) return problems
    await pause(PAUSE)
    return lookAgain(attemptsLeft - 1)
  }

  return lookAgain(ATTEMPTS)
}
