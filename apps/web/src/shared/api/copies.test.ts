import { QueryObserver } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { isText } from '../guards'
import { startSimulation, stopSimulation } from '../simulation/simulation'
import { changeCopy, forgetCopies, keepCopy, readCopy, startingFromCopy } from './copies'
import { createQueryClient } from './queryClient'

const FIVE_MINUTES = 300_000
const read = () => readCopy('collection', isText)

function observe(answer: () => Promise<string>) {
  const queryFn = vi.fn(answer)
  const observer = new QueryObserver(createQueryClient(), {
    queryKey: ['collection'],
    queryFn,
    ...startingFromCopy('collection', isText, FIVE_MINUTES),
  })
  return { observer, queryFn, stop: observer.subscribe(vi.fn()) }
}

describe('the copies that the phone keeps', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('keeps what the server answers, with the time of the reading', async () => {
    vi.useFakeTimers({ now: 1000 })
    await createQueryClient().query({ queryKey: ['collection'], queryFn: () => 'two beers' })
    expect(read()).toEqual({ readAt: 1000, data: 'two beers' })
  })

  it('leaves the other answers aside', async () => {
    await createQueryClient().query({ queryKey: ['feed'], queryFn: () => 'a new beer' })
    expect(localStorage).toHaveLength(0)
  })

  it('erases everything once the server says that nobody is signed in', async () => {
    keepCopy('profile', 'Adrien')
    keepCopy('collection', 'two beers')
    await createQueryClient().query({ queryKey: ['profile'], queryFn: () => null })
    expect(localStorage).toHaveLength(0)
  })

  it('erases what comes from the members with the copies, not the photos of the catalog', () => {
    const erase = vi.fn((_name: string) => Promise.resolve(true))
    vi.stubGlobal('caches', { delete: erase })
    forgetCopies()
    expect(erase.mock.calls).toEqual([['member-answers'], ['member-photos']])
  })

  it('leaves the real photos alone during a test case', () => {
    const erase = vi.fn((_name: string) => Promise.resolve(true))
    vi.stubGlobal('caches', { delete: erase })
    startSimulation({ path: '/app' })
    forgetCopies()
    stopSimulation()
    expect(erase).not.toHaveBeenCalled()
  })

  it('changes a copy without making it look newer, and never starts one', () => {
    keepCopy('collection', 'two beers', 1000)
    changeCopy('collection', isText, (beers) => `${beers}, one liked`)
    expect(read()).toEqual({ readAt: 1000, data: 'two beers, one liked' })
    forgetCopies()
    changeCopy('collection', isText, (beers) => `${beers}, one liked`)
    expect(read()).toBeNull()
  })

  it('ignores a copy that this version of the app cannot read', () => {
    keepCopy('collection', { beers: 2 })
    expect(read()).toBeNull()
    localStorage.setItem('collection-copy', 'broken')
    expect(read()).toBeNull()
  })

  it('shows the copy at once, and reads the server again however recent it is', async () => {
    keepCopy('collection', 'two beers')
    const { observer, queryFn, stop } = observe(() => Promise.resolve('three beers'))
    expect(observer.getCurrentResult().data).toBe('two beers')
    await vi.waitFor(() => expect(observer.getCurrentResult().data).toBe('three beers'))
    stop()
    observer.subscribe(vi.fn())()
    expect(queryFn).toHaveBeenCalledOnce()
  })
})
