import { catalog } from '@/lib/mocks/catalog'

const byTitle = (title: string) => catalog.find((item) => item.title === title)

describe('catalog mock', () => {
  it('catalogo_tiene_17_titulos_en_orden', () => {
    expect(catalog).toHaveLength(17)
    expect(catalog[0]?.title).toBe('Ted Lasso')
    expect(catalog[catalog.length - 1]?.title).toBe('Whiplash')
    expect(new Set(catalog.map((item) => item.id)).size).toBe(17)
  })

  it('durationMin_de_series_es_por_capitulo', () => {
    expect(byTitle('Brooklyn 99')).toMatchObject({ type: 'series', durationLabel: '22 min/cap', durationMin: 22 })
    expect(byTitle('Superbad')).toMatchObject({ type: 'movie', durationLabel: '1h 53m', durationMin: 113 })
  })
})
