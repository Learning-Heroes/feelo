import { matchLabel } from '@/features/suggest/matchLabel'

describe('matchLabel', () => {
  it('reads the match percentage as "{match}% match"', () => {
    expect(matchLabel(75)).toBe('75% match')
  })

  it('keeps 0 and 100 as they are', () => {
    expect(matchLabel(0)).toBe('0% match')
    expect(matchLabel(100)).toBe('100% match')
  })
})
