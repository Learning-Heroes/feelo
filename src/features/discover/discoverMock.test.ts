import { discoverDeck } from '@/features/discover/discoverMock'

describe('discoverMock', () => {
  it('mock_sin_play_en_la_etiqueta', () => {
    // ClipCard paints the ▶; the data carries only the time.
    expect(discoverDeck).toHaveLength(5)
    expect(discoverDeck.filter((clip) => clip.durationLabel.includes('▶'))).toEqual([])
  })

  it('mazo_fijo_en_orden', () => {
    // The deck is deterministic: same cards, same order, same data on every run.
    const netflix = { name: 'Netflix', color: '#e50914' }
    const prime = { name: 'Prime', color: '#00a8e1' }
    expect(discoverDeck).toEqual([
      {
        title: 'Título de ejemplo',
        type: '🎬 Película',
        genre: 'Comedia',
        durationLabel: '1:42',
        progress: 0.3,
        platforms: [netflix, prime],
        description: 'Descripción corta de ejemplo para comprobar cómo se lee el texto de la card.',
      },
      {
        title: 'La noche del faro',
        type: '🎬 Película',
        genre: 'Suspense',
        durationLabel: '1:15',
        progress: 0.55,
        platforms: [netflix],
        description: 'Un guardián solitario descubre que alguien más vive en el faro.',
      },
      {
        title: 'Casa de verano',
        type: '📺 Serie',
        genre: 'Drama',
        durationLabel: '2:03',
        progress: 0.1,
        platforms: [prime],
        description: 'Tres hermanos se reúnen una última vez antes de vender la casa familiar.',
      },
      {
        title: 'Código rojo',
        type: '📺 Serie',
        genre: 'Acción',
        durationLabel: '0:58',
        progress: 0.8,
        platforms: [netflix, prime],
        description: 'Una agente rastrea una filtración que amenaza a toda la ciudad.',
      },
      {
        title: 'Pequeños milagros',
        type: '🎬 Película',
        genre: 'Romance',
        durationLabel: '1:30',
        progress: 0.45,
        platforms: [],
        description: 'Dos desconocidos se cruzan cada día en el mismo tren sin hablarse.',
      },
    ])
  })
})
