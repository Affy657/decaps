import { describe, expect, it } from 'vitest'
import { breweryInitials } from './breweryInitials'

describe('breweryInitials', () => {
  it.each([
    ['Abbaye des Trois Bobards', 'TB'],
    ['Brasserie de la Factice', 'F'],
    ['Songe Creux', 'SC'],
    ['Brasserie de l’Abbaye du Vain Mot', 'VM'],
    ["Brasserie de l'Abbaye des Rires", 'R'],
    ['Calembredaine Brewing Co.', 'C'],
    ['Brouwerij Sornette', 'S'],
    ['Simili Brewery', 'S'],
  ])('keeps what tells %s apart', (name, initials) => {
    expect(breweryInitials(name)).toBe(initials)
  })

  it('keeps the usual words when the name has nothing else', () => {
    expect(breweryInitials('Brasserie')).toBe('B')
  })
})
