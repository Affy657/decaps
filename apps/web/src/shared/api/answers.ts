import { ApiError, errorCodeOf } from './errors'

type Answer<Data> = {
  readonly data?: Data
  readonly error?: unknown
  readonly response: Response
}

export function checkAnswer<Data>({ error, response }: Answer<Data>): void {
  if (!response.ok) throw new ApiError(response.status, errorCodeOf(error))
}

export function dataOf<Data>(answer: Answer<Data>): Data {
  checkAnswer(answer)
  if (answer.data === undefined) throw new ApiError(answer.response.status)
  return answer.data
}
