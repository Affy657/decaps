import { describe, expect, it } from 'vitest'
import { invitationPathIn } from './invitationLink'

const { origin } = location

describe('invitationPathIn', () => {
  it.each([
    [`${origin}/?invitation=secret`, '/?invitation=secret'],
    [`  ${origin}/Lucas?invitation=secret  `, '/Lucas?invitation=secret'],
    [`Rejoins-moi\n${origin}/Lucas?invitation=secret&x=1 !`, '/Lucas?invitation=secret'],
    [`${origin}/Lucas ${origin}/Zo%C3%A9?invitation=a%26b`, '/Zo%C3%A9?invitation=a%26b'],
    [`Voilà (${origin}/Lucas?invitation=secret).`, '/Lucas?invitation=secret'],
    [`<${origin}/Lucas?invitation=secret!>`, '/Lucas?invitation=secret'],
    [`${origin}/app/settings?invitation=secret`, '/?invitation=secret'],
  ])('finds the page of the invitation in %j', (text, path) => {
    expect(invitationPathIn(text)).toBe(path)
  })

  it.each([
    '',
    'secret',
    'https://',
    `${origin}/Lucas`,
    `${origin}/?invitation=`,
    `${origin}/?invitation=%20`,
    'https://elsewhere.example/Lucas?invitation=secret',
    'javascript:alert(1)?invitation=secret',
  ])('finds nothing in %j', (text) => {
    expect(invitationPathIn(text)).toBeNull()
  })
})
