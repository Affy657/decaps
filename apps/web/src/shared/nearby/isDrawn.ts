import { createContext, useContext } from 'react'

export const IsDrawn = createContext(true)

export const useIsDrawn = (): boolean => useContext(IsDrawn)
