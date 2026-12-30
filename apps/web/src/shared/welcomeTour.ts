import { forget, keep, readKept } from './storage'

const WELCOME_TOUR = 'welcome-tour'
const DUE = 'due'

export const NO_WELCOME_TOUR = { [WELCOME_TOUR]: null }

export const isWelcomeTourDue = () => readKept(WELCOME_TOUR) === DUE
export const expectWelcomeTour = () => keep(WELCOME_TOUR, DUE)
export const forgetWelcomeTour = () => forget(WELCOME_TOUR)
