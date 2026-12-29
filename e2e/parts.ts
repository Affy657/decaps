import type { Reporter, Suite, TestRun } from '@playwright/test/reporter'

interface Part {
  readonly part: number
  readonly parts: number
}

class PartReporter implements Reporter {
  readonly #part: Part

  constructor(part: Part) {
    this.#part = part
  }

  printsToStdio() {
    return false
  }

  preprocess({ suite, testRun }: { suite: Suite; testRun: TestRun }) {
    const { part, parts } = this.#part
    const others = suite.allTests().filter((_, index) => index % parts !== part - 1)
    for (const test of others) testRun.exclude(test)
    return Promise.resolve()
  }
}

export default PartReporter
