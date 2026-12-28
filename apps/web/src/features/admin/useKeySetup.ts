import { useState } from 'react'
import { useRefreshSecondCheck } from './useSecondCheck'

export function useKeySetup() {
  const refresh = useRefreshSecondCheck()
  const [isSettingUp, setIsSettingUp] = useState(false)
  const [round, setRound] = useState(0)
  const onStart = () => setIsSettingUp(true)
  const onDone = () => {
    void refresh().finally(() => {
      setIsSettingUp(false)
      setRound((done) => done + 1)
    })
  }
  return { isSettingUp, round, steps: { onStart, onDone } }
}
