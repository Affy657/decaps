import { describe, expect, it } from 'vitest'
import type { Group } from './groups'
import { groupsInSight } from './groupsInSight'
import type { View } from './view'

const SIZE = { width: 100, height: 60 }
const VIEW: View = { x: 500, y: 500, scale: 1 }
const groupAt = (x: number, y: number): Group => ({ id: `${x},${y}`, x, y, breweries: [] })
const idsInSight = (groups: readonly Group[], reach = 0) =>
  groupsInSight(groups, { view: VIEW, size: SIZE, reach }).map(({ group }) => group.id)

describe('groupsInSight', () => {
  it('places a group on the screen', () => {
    const [middle] = groupsInSight([groupAt(500, 500)], { view: VIEW, size: SIZE })
    expect(middle?.place).toEqual({ x: 50, y: 30 })
  })

  it('leaves out the groups around the screen', () => {
    const groups = [groupAt(449, 500), groupAt(551, 500), groupAt(500, 469), groupAt(500, 531)]
    expect(idsInSight([...groups, groupAt(450, 470), groupAt(550, 530)])).toEqual([
      '450,470',
      '550,530',
    ])
  })

  it('keeps a group that still reaches the screen', () => {
    expect(idsInSight([groupAt(440, 500), groupAt(420, 500)], 20)).toEqual(['440,500'])
  })
})
