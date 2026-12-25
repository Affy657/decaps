import type { UseQueryResult } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { withApp } from '@/shared/test/withApp'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { Loaded } from './Loaded'

const PAUSED = { data: undefined, error: null, isPaused: true } as UseQueryResult<string>

const offlineList = () =>
  withApp(
    <Loaded query={{ ...PAUSED }} loading={<p>Loading</p>}>
      {(name) => name}
    </Loaded>,
  )

describe('Loaded', () => {
  afterEach(removeVibrator)

  it('is felt once when there is no network, even if the screen is drawn again', () => {
    const vibrator = stubVibrator()
    const { rerender } = render(offlineList())
    expect(screen.getByRole('alert')).toBeInTheDocument()
    rerender(offlineList())
    rerender(offlineList())
    expect(vibrator).toHaveBeenCalledOnce()
  })
})
