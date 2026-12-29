import type { OwnedExtra } from '@/shared/api/client'

export function ownedExtra(name: string, facts: Partial<OwnedExtra> = {}): OwnedExtra {
  return {
    extra: {
      id: name,
      name,
      family: 'energyDrink',
      format: 'slimCan25',
      catalogPhoto: null,
      ownPhoto: null,
    },
    addedAt: '2026-12-12T20:00:00Z',
    rating: null,
    liked: false,
    ...facts,
  }
}
