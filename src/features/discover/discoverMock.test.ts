import { discoverDeck } from '@/features/discover/discoverMock'

describe('discoverMock', () => {
  it('mock_sin_play_en_la_etiqueta', () => {
    // ClipCard paints the ▶; the data carries only the time.
    expect(discoverDeck).toHaveLength(5)
    expect(discoverDeck.filter((clip) => clip.durationLabel.includes('▶'))).toEqual([])
  })
})
