import type { Usage, WeekOfUse } from '@/shared/api/client'

const FIRST_WEEK: WeekOfUse = {
  startsOn: '2026-12-28',
  memberCount: 6,
  scanCount: 84,
  addedBeerCount: 52,
  followCount: 14,
  sentBeerCount: 3,
}

export const FIRST_FIGURES: Usage = { weeks: [FIRST_WEEK], joinedCount: 0, returnedCount: 0 }

export const USAGE: Usage = {
  weeks: [
    FIRST_WEEK,
    { ...FIRST_WEEK, startsOn: '2027-01-04', memberCount: 11, scanCount: 212, followCount: 31 },
    { ...FIRST_WEEK, startsOn: '2027-01-11', scanCount: 0, addedBeerCount: 0, sentBeerCount: 0 },
    { ...FIRST_WEEK, startsOn: '2027-01-18', memberCount: 9, scanCount: 97, followCount: 4 },
    { ...FIRST_WEEK, startsOn: '2027-01-25', memberCount: 14, scanCount: 1240, sentBeerCount: 21 },
    { ...FIRST_WEEK, startsOn: '2027-02-01', memberCount: 8, scanCount: 45, addedBeerCount: 19 },
  ],
  joinedCount: 17,
  returnedCount: 11,
}
