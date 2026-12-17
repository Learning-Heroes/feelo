import { formatTime } from '@/features/suggest/formatTime'

// Task "Valores (MVP)", row "Texto del valor (formatTime)": the examples, copied literally.
describe('formatTime', () => {
  it('format_time_ejemplos', () => {
    expect(formatTime(15)).toBe('15 min')
    expect(formatTime(60)).toBe('1 h')
    expect(formatTime(90)).toBe('1 h 30 min')
    expect(formatTime(185)).toBe('3 h 5 min')
    expect(formatTime(190)).toBe('3 h o más')
  })
})
