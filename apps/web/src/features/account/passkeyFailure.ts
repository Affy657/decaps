import { WordedError } from '@/shared/api/problem'
import type { Texts } from '@/shared/i18n/texts'

export type PasskeyProblem = keyof Texts['passkeys']['problems']

export class PasskeyFailure extends WordedError {
  readonly problem: PasskeyProblem

  constructor(problem: PasskeyProblem) {
    super(`The passkey failed: ${problem}`)
    this.name = 'PasskeyFailure'
    this.problem = problem
  }

  textIn(texts: Texts): string {
    return texts.passkeys.problems[this.problem]
  }
}
