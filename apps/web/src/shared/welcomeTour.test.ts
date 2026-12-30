import { expectWelcomeTour, forgetWelcomeTour, isWelcomeTourDue } from './welcomeTour'

afterEach(() => localStorage.clear())

it('waits for a new member, until it is over', () => {
  expect(isWelcomeTourDue()).toBe(false)
  expectWelcomeTour()
  expect(isWelcomeTourDue()).toBe(true)
  forgetWelcomeTour()
  expect(isWelcomeTourDue()).toBe(false)
})
