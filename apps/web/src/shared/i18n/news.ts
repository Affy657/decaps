import type { Language } from './languages'
import writtenNews from './news.json'

export type Wording = Readonly<Record<Language, string>>

export const KINDS_OF_CHANGE = ['added', 'changed', 'fixed'] as const
export type KindOfChange = (typeof KINDS_OF_CHANGE)[number]
export type Changes = Readonly<Record<KindOfChange, readonly Wording[]>>

type Version = Changes & { readonly version: string; readonly date: string }

export const news: { readonly pending: Changes; readonly versions: readonly Version[] } =
  writtenNews
