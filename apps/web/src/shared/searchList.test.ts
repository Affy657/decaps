import { describe, expect, it } from 'vitest'
import { searchList } from './searchList'

const listOf = (count: number) => Array.from({ length: count }, (_, place) => `Léo${place}`)
const nameOf = (name: string) => name

describe('searchList', () => {
  it('finds an item of a long list by a part of its name, without its accents', () => {
    const list = [...listOf(12), 'Zoé']
    expect(searchList(list, nameOf, '')).toEqual({ isLong: true, found: list })
    expect(searchList(list, nameOf, ' ZOE ').found).toEqual(['Zoé'])
  })

  it('shows the whole of a list that is read at a glance, since it has no field', () => {
    const list = listOf(12)
    expect(searchList(list, nameOf, 'Zoé')).toEqual({ isLong: false, found: list })
  })
})
