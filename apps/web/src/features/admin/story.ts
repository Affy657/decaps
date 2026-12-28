import type { Story } from '@/shared/api/client'

export const LONGEST_STORY = 600

export type StoryDraft = {
  readonly french: string
  readonly english: string
}

export const draftOfStory = (story: Story | null): StoryDraft =>
  story ?? { french: '', english: '' }

export const onOneLine = (typed: string) => typed.trim().replaceAll(/\s+/g, ' ')

const isTold = (text: string) => text !== '' && text.length <= LONGEST_STORY

export function storyOf(draft: StoryDraft): Story | null | undefined {
  const french = onOneLine(draft.french)
  const english = onOneLine(draft.english)
  if (french === '' && english === '') return null
  return isTold(french) && isTold(english) ? { french, english } : undefined
}
