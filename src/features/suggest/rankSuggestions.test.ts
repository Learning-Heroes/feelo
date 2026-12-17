import { rankSuggestions, type RankContext, type RankInput } from '@/features/suggest/rankSuggestions'
import { suggestDefaults } from '@/features/suggest/suggestDefaults'

/** [title, score] pairs, the shape the task's test cases are written in. */
const scores = (input: RankInput, context: RankContext = suggestDefaults, random: () => number = () => 0.5) =>
  rankSuggestions(input, context, random).map((s) => [s.title.title, s.score] as const)

const BAJON_REPAIR_SERIE: RankInput = { mood: { v: -0.6, a: -0.6 }, intent: 'repair', format: 'series', time: 'unlimited' }

describe('rankSuggestions', () => {
  it('ranking_bajon_repair_serie', () => {
    expect(scores(BAJON_REPAIR_SERIE)).toEqual([
      ['Brooklyn 99', 0.751],
      ['Fallout', 0.563],
      ['The Bear', 0.501],
      ['Amor y anarquía', 0.5],
      ['Dark', 0.498],
      ['Nuestro planeta', 0.458],
    ])
    const [top] = rankSuggestions(BAJON_REPAIR_SERIE, suggestDefaults)
    expect(top?.match).toBe(75)
  })

  it('ranking_euforico_congruent_peli_100', () => {
    // Movies ≤ 100 min: Intensamente 2 (disney) and El hoyo (netflix). Platform filter would
    // leave 2 < 3 titles, so it does not apply (both are on the user's platforms anyway).
    expect(scores({ mood: { v: 0.7, a: 0.7 }, intent: 'congruent', format: 'movie', time: 100 })).toEqual([
      ['Intensamente 2', 0.592],
      ['El hoyo', 0.445],
    ])
  })

  it('solo_apple_no_filtra', () => {
    const context: RankContext = { ...suggestDefaults, userPlatforms: new Set(['apple']) }
    const ranked = scores(BAJON_REPAIR_SERIE, context)
    expect(ranked.slice(0, 2)).toEqual([
      ['Brooklyn 99', 0.751],
      ['Ted Lasso', 0.659],
    ])
    // Not filtered: every series is in the pool, including those not on apple.
    expect(ranked).toHaveLength(8)
  })

  it('tiempo_15_peli_se_ignora', () => {
    // The task gives no mood or intent for this case: mood (0, 0) (the flow's initial mood) with
    // congruent is the input that reproduces the task's numbers.
    const ranked = rankSuggestions(
      { mood: { v: 0, a: 0 }, intent: 'congruent', format: 'movie', time: 15 },
      suggestDefaults,
      () => 0.5,
    )
    expect(ranked.slice(0, 2).map((s) => [s.title.id, s.score])).toEqual([
      ['gdg-vol-3', 0.729],
      ['superbad', 0.658],
    ])
    // No movie fits 15 min, so the time filter is ignored: movies over 15 min stay.
    expect(ranked.every((s) => s.title.durationMin > 15)).toBe(true)
  })

  it('seen_y_unseen', () => {
    const context: RankContext = { ...suggestDefaults, seen: new Set(['brooklyn-99']), unseen: new Set(['dark']) }
    const ranked = scores(BAJON_REPAIR_SERIE, context)
    expect(ranked.slice(0, 2)).toEqual([
      ['Fallout', 0.563],
      ['Dark', 0.548],
    ])
    expect(ranked.map(([title]) => title)).not.toContain('Brooklyn 99')
  })

  it('seen_acepta_un_map', () => {
    const context: RankContext = { ...suggestDefaults, seen: new Map([['brooklyn-99', 'loved']]) }
    expect(scores(BAJON_REPAIR_SERIE, context)[0]).toEqual(['Fallout', 0.563])
  })

  it('pool_solo_del_formato', () => {
    const ranked = rankSuggestions({ ...BAJON_REPAIR_SERIE, format: 'movie' }, suggestDefaults)
    expect(ranked.length).toBeGreaterThan(0)
    expect(ranked.every((s) => s.title.type === 'movie')).toBe(true)
  })

  it('pool_vacio_usa_todo_el_formato', () => {
    const allSeries = ['ted-lasso', 'brooklyn-99', 'the-bear', 'dark', 'fallout', 'nuestro-planeta', 'amor-y-anarquia', 'chernobyl']
    const context: RankContext = { ...suggestDefaults, seen: new Set(allSeries) }
    expect(rankSuggestions(BAJON_REPAIR_SERIE, context).map((s) => s.title.id).sort()).toEqual([...allSeries].sort())
  })

  it('explore_random_05', () => {
    const random = jest.fn(() => 0.5)
    const input: RankInput = { ...BAJON_REPAIR_SERIE, intent: 'explore' }

    const first = scores(input, suggestDefaults, random)
    const second = scores(input, suggestDefaults, random)

    expect(random).toHaveBeenCalled()
    expect(second).toEqual(first)
    // random 0.5 → no jitter: target (0.36, 0.36), prior V−A− explore = Acción, Thriller.
    expect(first).toEqual([
      ['Fallout', 0.798],
      ['Dark', 0.634],
      ['Brooklyn 99', 0.586],
      ['Amor y anarquía', 0.517],
      ['The Bear', 0.506],
      ['Nuestro planeta', 0.437],
    ])
  })

  it('scores_con_3_decimales_y_match', () => {
    for (const s of rankSuggestions(BAJON_REPAIR_SERIE, suggestDefaults)) {
      expect(Math.round(s.score * 1000) / 1000).toBe(s.score)
      expect(s.match).toBe(Math.round(s.score * 100))
    }
  })

  it('no_hay_peticiones_de_red', () => {
    const fetchSpy = jest.fn()
    const original = globalThis.fetch
    globalThis.fetch = fetchSpy
    try {
      rankSuggestions(BAJON_REPAIR_SERIE, suggestDefaults)
    } finally {
      globalThis.fetch = original
    }
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
