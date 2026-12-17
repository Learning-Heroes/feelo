import { render, screen, within } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'

import { ClipCard } from '@/features/discover/ClipCard'
import { discoverDeck } from '@/features/discover/discoverMock'
import { colors, glass, layout } from '@/theme/tokens'

const styleOf = (testID: string) => StyleSheet.flatten(screen.getByTestId(testID).props.style)

// The two pills share one top row: its style places them.
const topRow = () => {
  const row = screen.getByTestId('clip-duration').parent
  if (row === null) throw new Error('clip-duration has no parent')
  return row
}

describe('ClipCard', () => {
  it('titulo_largo_se_corta_a_dos_lineas', async () => {
    const title = 'Un título de ejemplo larguísimo '.padEnd(80, 'x')
    expect(title).toHaveLength(80)

    await render(<ClipCard clip={{ ...discoverDeck[0], title }} />)

    const titleText = screen.getByTestId('clip-title')
    expect(titleText).toHaveTextContent(title)
    expect(titleText.props.numberOfLines).toBe(2)
    expect(titleText.props.ellipsizeMode).toBe('tail')
  })

  it('sin_plataformas_no_pinta_chips', async () => {
    await render(<ClipCard clip={{ ...discoverDeck[0], platforms: [] }} />)

    expect(screen.queryByTestId('clip-platforms')).not.toBeOnTheScreen()
    expect(screen.getByTestId('clip-title')).toBeOnTheScreen()
    expect(screen.getByTestId('clip-description')).toBeOnTheScreen()
  })

  it('la_tarjeta_tiene_fondo_opaco', async () => {
    await render(<ClipCard clip={discoverDeck[0]} />)

    expect(glass.panel.solid).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(screen.getByTestId('clip-card')).toHaveStyle({ backgroundColor: glass.panel.solid })
  })

  it('insignia_clip_con_punto', async () => {
    await render(<ClipCard clip={discoverDeck[0]} />)

    const badge = screen.getByTestId('clip-badge')
    const dot = within(badge).getByTestId('clip-badge-dot')
    expect(badge).toHaveTextContent('CLIP')
    expect(dot).toHaveStyle({
      width: layout.clipPill.dot,
      height: layout.clipPill.dot,
      backgroundColor: colors.lavanda,
    })
    // The dot comes before the text.
    expect(badge.children[0]).toBe(dot)
    expect(topRow().children[0]).toBe(badge)
  })

  it('duracion_con_play', async () => {
    await render(<ClipCard clip={{ ...discoverDeck[0], durationLabel: '1:42' }} />)

    expect(screen.getByTestId('clip-duration')).toHaveTextContent('▶ 1:42', { exact: true })
  })

  it('duracion_arriba_a_la_derecha', async () => {
    await render(<ClipCard clip={discoverDeck[0]} />)

    const row = topRow()
    const rowStyle = StyleSheet.flatten(row.props.style)
    expect(rowStyle.top).toBeDefined()
    expect(rowStyle.right).toBeDefined()
    expect(rowStyle.bottom).toBeUndefined()
    expect(rowStyle).toMatchObject({ flexDirection: 'row', justifyContent: 'space-between' })
    // Last child of a space-between row: the right end.
    expect(row.children[row.children.length - 1]).toBe(screen.getByTestId('clip-duration'))
    expect(styleOf('clip-duration').bottom).toBeUndefined()
  })

  it('pildoras_comparten_estilo', async () => {
    await render(<ClipCard clip={discoverDeck[0]} />)

    const pill = { backgroundColor: colors.clipPillFill, borderColor: colors.clipPillBorder, borderWidth: 1 }
    expect(screen.getByTestId('clip-badge')).toHaveStyle(pill)
    expect(screen.getByTestId('clip-duration')).toHaveStyle(pill)
  })

  it('duracion_larga', async () => {
    await render(<ClipCard clip={{ ...discoverDeck[0], durationLabel: '1:58:30' }} />)

    const text = within(screen.getByTestId('clip-duration')).getByText('▶ 1:58:30')
    expect(text.props.numberOfLines).toBe(1)
  })

  it('pildoras_a_14px', async () => {
    await render(<ClipCard clip={discoverDeck[0]} />)

    expect(layout.clipPill.inset).toBe(14)
    expect(topRow()).toHaveStyle({
      position: 'absolute',
      top: layout.clipPill.inset,
      left: layout.clipPill.inset,
      right: layout.clipPill.inset,
      alignItems: 'center',
    })
    expect(screen.getByTestId('clip-badge').parent).toBe(topRow())
  })

  it('resto_de_la_tarjeta_intacto', async () => {
    const clip = discoverDeck[0]
    await render(<ClipCard clip={clip} />)

    expect(screen.getByTestId('clip-title')).toHaveTextContent(clip.title)
    const tags = screen.getByTestId('clip-tags')
    expect(within(tags).getByText(clip.type)).toBeOnTheScreen()
    expect(within(tags).getByText(clip.genre)).toBeOnTheScreen()
    const platforms = screen.getByTestId('clip-platforms')
    for (const platform of clip.platforms) expect(within(platforms).getByText(platform.name)).toBeOnTheScreen()
    expect(screen.getByTestId('clip-description')).toHaveTextContent(clip.description)
    expect(within(screen.getByTestId('clip-area')).getByTestId('clip-progress')).toBeOnTheScreen()
  })
})
