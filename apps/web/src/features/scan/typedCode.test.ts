import { describe, expect, it } from 'vitest'
import { onlyDigits, readTypedCode } from './typedCode'

describe('onlyDigits', () => {
  it('keeps the thirteen first digits of what is typed or pasted', () => {
    expect(onlyDigits('2 000000 000015')).toBe('2000000000015')
    expect(onlyDigits('code 20000000000159')).toBe('2000000000015')
  })
})

describe('readTypedCode', () => {
  it.each([
    ['2000000000015', '02000000000015'],
    ['20000004', '00000020000004'],
    ['036000291452', '00036000291452'],
    ['04252614', '00042100005264'],
    ['00120029', '00001200002009'],
  ])('reads %s', (typed, gtin) => {
    expect(readTypedCode(typed)).toEqual({ gtin })
  })

  it('asks for eight or thirteen digits', () => {
    expect(readTypedCode('200000')).toEqual({ problem: 'wrongLength' })
    expect(readTypedCode('')).toEqual({ problem: 'wrongLength' })
  })

  it('notices a wrong digit', () => {
    expect(readTypedCode('2000000000016')).toEqual({ problem: 'wrongCode' })
    expect(readTypedCode('40000038')).toEqual({ problem: 'wrongCode' })
  })
})
