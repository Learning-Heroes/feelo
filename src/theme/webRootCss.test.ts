import { colors } from '@/theme/tokens'
import { applyWebRootBackground } from '@/theme/webRootCss'

describe('applyWebRootBackground', () => {
  it('pinta_html_y_body_con_el_fondo_noche', () => {
    const doc = { documentElement: { style: { backgroundColor: '' } }, body: { style: { backgroundColor: '' } } }

    applyWebRootBackground(doc)

    expect(doc.documentElement.style.backgroundColor).toBe(colors.noche)
    expect(doc.body.style.backgroundColor).toBe(colors.noche)
  })
})
