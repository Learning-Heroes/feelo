import { ambient, colors, counter, deck, discoverHeader, glass, layout, legend, motion, overlay, radius, swipe, tabBar, toast, typography, wordmark } from '@/theme/tokens'

describe('motion tokens', () => {
  it('motion_morph_es_continuo_sin_duracion', () => {
    // Brand book §9 (D1): "continuo, ligado al gesto", no duration.
    expect(motion.morph).toEqual({ mode: 'continuous', drivenBy: 'gesture' })
  })
})

describe('tab bar tokens', () => {
  it('tokens_de_tab_bar_coinciden_con_mvp', () => {
    // Bar
    expect(tabBar.height).toBe(64)
    expect(radius.pill).toBe(99)
    expect(glass.bar.tint).toBe('rgba(10,10,16,.6)')
    expect(glass.bar.border).toBe('rgba(255,255,255,.13)')
    expect(glass.bar.solid).toBe('#0A0A10')
    expect(colors.highlight).toBe('rgba(255,255,255,.22)')
    expect(tabBar.shadow).toEqual({ offsetY: 18, blur: 40, color: 'rgba(0,0,0,.55)' })

    // Wrap
    expect(tabBar.wrapTop).toBe(10)
    expect(tabBar.wrapSide).toBe(26)
    expect(tabBar.wrapMinBottom).toBe(14)

    // Scale
    expect(tabBar.scalePressed).toBe(1.04)
    expect(tabBar.scaleDragging).toBe(1.06)

    // Indicator
    expect(tabBar.indicator.inset).toBe(6)
    expect(tabBar.indicator.offset).toBe(4)
    expect(tabBar.indicator.shrink).toBe(8)
    expect(tabBar.indicator.gradient).toEqual(['rgba(185,175,255,.22)', 'rgba(139,124,246,.08)'])
    expect(tabBar.indicator.border).toBe('rgba(139,124,246,.4)')
    expect(tabBar.indicator.glow).toEqual({ offsetY: 4, blur: 18, color: 'rgba(139,124,246,.25)' })
    expect(tabBar.indicator.highlight).toBe('rgba(255,255,255,.25)')

    // Items
    expect(tabBar.item.gap).toBe(3)
    expect(tabBar.item.iconSize).toBe(24)
    expect(tabBar.item.iconActiveScale).toBe(1.1)
    expect(tabBar.item.iconActiveLift).toBe(-1)
    expect(tabBar.item.cutoutOpacity).toBe(0.55)
    expect(typography.tabLabel).toMatchObject({ fontFamily: 'Sora_600SemiBold', fontSize: 10.5 })
    expect(colors.texto3).toBe('rgba(242,241,247,.34)')
    expect(colors.lavanda).toBe('#B9AFFF')

    // Motion
    expect(motion.spring).toEqual([0.3, 1.25, 0.4, 1])
    expect(motion.duration).toEqual({
      press: 300,
      indicatorTap: 450,
      indicatorDrag: 80,
      itemColor: 300,
      itemIcon: 350,
      reduceMotionFade: 200,
      swipeExit: 500,
      swipeReturn: 450,
      deckShift: 400,
      toastIn: 500,
      toastVisible: 1400,
      stepOpacity: 450,
      stepTransform: 500,
      dots: 450,
      ambient: 1200,
      journey: 2500,
    })
  })
})

describe('swiper tokens', () => {
  it('tokens_de_swiper_coinciden_con_mvp', () => {
    expect(colors.paz).toBe('#7DDCC8')
    expect(colors.tension).toBe('#E8506E')
    expect(colors.euforia).toBe('#FFAF5F')
    expect(colors.violetaDim).toBe('rgba(139,124,246,.16)')
    expect(colors.violetaBorder).toBe('rgba(139,124,246,.3)')
    expect(colors.violetaDeep).toBe('#6C5CE0')

    expect(swipe).toEqual({
      threshold: 90,
      overlayMin: 20,
      dragRotate: 0.05,
      exitRotate: 0.06,
      exitX: 600,
      exitY: 800,
      exitOtherAxisFactor: 2,
      advanceDelay: 280,
    })

    expect(motion.exit).toEqual([0.25, 0.8, 0.25, 1])
    expect(motion.duration).toMatchObject({
      swipeExit: 500,
      swipeReturn: 450,
      deckShift: 400,
      toastIn: 500,
      toastVisible: 1400,
      reduceMotionFade: 200,
    })

    expect(deck.slots).toEqual([
      { scale: 1, y: 0, opacity: 1 },
      { scale: 0.96, y: 13, opacity: 0.8 },
      { scale: 0.92, y: 26, opacity: 0.55 },
    ])

    expect(overlay.borderWidth).toBe(1.5)
    expect(overlay.paddingX).toBe(18)
    expect(overlay.paddingY).toBe(10)
    expect(overlay.right).toEqual({
      color: '#7DDCC8',
      background: 'rgba(20,70,60,.5)',
      anchor: 'left',
      offset: 18,
      rotate: -8,
    })
    expect(overlay.left).toEqual({
      color: '#E8506E',
      background: 'rgba(90,20,35,.5)',
      anchor: 'right',
      offset: 18,
      rotate: 8,
    })
    expect(overlay.up).toEqual({
      color: '#FFAF5F',
      background: 'rgba(90,60,20,.5)',
      anchor: 'bottom',
      offset: 110,
      rotate: -4,
    })
    expect(overlay.down).toEqual({
      color: '#B9AFFF',
      background: 'rgba(50,40,100,.5)',
      anchor: 'top',
      offset: 70,
      rotate: 3,
    })
    expect(typography.overlay).toMatchObject({ fontFamily: 'Sora_800ExtraBold', fontSize: 16 })

    expect(toast).toEqual({ top: 14, offscreen: 70, paddingX: 18, paddingY: 10 })
    expect(typography.toast).toMatchObject({ fontFamily: 'Sora_600SemiBold', fontSize: 13.5 })
    expect(glass.toast).toMatchObject({ tint: 'rgba(10,10,16,.75)', border: colors.surfaceBorder, solid: '#0A0A10' })
    expect(glass.overlayRight).toMatchObject({ tint: 'rgba(20,70,60,.5)', border: '#7DDCC8', solid: '#14463C' })
    expect(glass.overlayLeft).toMatchObject({ tint: 'rgba(90,20,35,.5)', border: '#E8506E', solid: '#5A1423' })
    expect(glass.overlayUp).toMatchObject({ tint: 'rgba(90,60,20,.5)', border: '#FFAF5F', solid: '#5A3C14' })
    expect(glass.overlayDown).toMatchObject({ tint: 'rgba(50,40,100,.5)', border: '#B9AFFF', solid: '#322864' })

    expect(typography.counter).toMatchObject({ fontFamily: 'Sora_600SemiBold', fontSize: 12 })
    expect(counter).toEqual({ paddingX: 12, paddingY: 6 })
    expect(typography.legend).toMatchObject({ fontFamily: 'Sora_600SemiBold', fontSize: 10.5 })
    expect(legend.emojiSize).toBe(14)
    expect(discoverHeader.padding).toEqual({ top: 4, x: 2, bottom: 12 })
  })

  it('tokens_de_wordmark_coinciden_con_mvp', () => {
    expect(wordmark.fontSize).toBe(24)
    expect(wordmark.letterSpacing).toBe(-1.2)
    expect(wordmark.orbSize).toBe(0.62)
    expect(wordmark.orbGap).toBe(0.06)
    expect(wordmark.orbDrop).toBe(0.02)
    expect(wordmark.orbCenter).toEqual([0.35, 0.3])
    expect(wordmark.orbStops).toEqual([
      [0, '#FFFFFF'],
      [0.35, '#B9AFFF'],
      [0.8, '#6C5CE0'],
    ])
    expect(wordmark.glow).toEqual({ color: 'rgba(139,124,246,.55)', radius: 0.4 })
  })
})

describe('suggest flow tokens', () => {
  it('tokens_de_sugerir_coinciden_con_mvp', () => {
    // Dots
    expect(layout.dot).toBe(6)
    expect(layout.dotActiveWidth).toBe(18)
    expect(layout.dotGap).toBe(6)
    expect(radius.dot).toBe(3)
    expect(colors.dotOff).toBe('rgba(255,255,255,.2)')
    expect(colors.lavanda).toBe('#B9AFFF')

    // Step texts
    expect(colors.violeta).toBe('#8B7CF6')
    expect(typography.stepTag).toEqual({ fontFamily: 'Sora_600SemiBold', fontSize: 12 })
    expect(typography.stepTitle).toEqual({
      fontFamily: 'Sora_800ExtraBold',
      fontSize: 23,
      letterSpacing: -0.46,
      lineHeight: 26.45,
    })
    expect(typography.stepSubtitle).toEqual({ fontFamily: 'Sora_400Regular', fontSize: 14, lineHeight: 19.6 })
    expect(layout.stepTagGap).toBe(6)
    expect(layout.stepTitleGap).toBe(4)
    expect(layout.stepSubtitleGap).toBe(14)

    // Step transition
    expect(motion.ease).toEqual([0.25, 0.8, 0.25, 1])
    expect(motion.step).toEqual({ offset: 50, scale: 0.97 })

    // Primary button
    expect(layout.buttonPadding).toBe(15)
    expect(layout.touchTarget).toBe(44)
    expect(typography.button).toEqual({ fontFamily: 'Sora_800ExtraBold', fontSize: 16 })
    expect(colors.white).toBe('#FFFFFF')
    expect(colors.violetaDeep).toBe('#6C5CE0')
    expect(layout.buttonShadow).toEqual({ offsetY: 10, blur: 26 })
    expect(colors.buttonShadow).toBe('rgba(139,124,246,.35)')
    expect(colors.buttonHighlight).toBe('rgba(255,255,255,.5)')
    expect(motion.tap).toEqual({ scale: 0.96, duration: 250 })
  })
})

describe('mood grid tokens', () => {
  it('tokens_de_mood_grid_coinciden_con_mvp', () => {
    // Position → values
    expect(layout.moodGrid.pad).toBe(44)

    // Quadrant lines: 1 px, rgba(255,255,255,.08), 8 %–92 % of the side, opacity .5
    expect(layout.moodGrid.line).toEqual({ width: 1, inset: '8%', opacity: 0.5 })
    expect(colors.moodGridLine).toBe('rgba(255,255,255,.08)')

    // Axes: Sora 600 11.5 px, texto 3, 12 from the edge
    expect(typography.moodAxis).toEqual({ fontFamily: 'Sora_600SemiBold', fontSize: 11.5 })
    expect(colors.texto3).toBe('rgba(242,241,247,.34)')
    expect(layout.moodGrid.axisOffset).toBe(12)

    // Bubble: 76 × 76, shadow 0 10 24 rgba(0,0,0,.45), glow 22 at 55 %
    expect(layout.moodGrid.bubble).toBe(76)
    expect(layout.moodGrid.bubbleShadow).toEqual({ offsetY: 10, blur: 24 })
    expect(colors.moodBubbleShadow).toBe('rgba(0,0,0,.45)')
    expect(layout.moodGrid.bubbleGlow).toEqual({ blur: 22, alpha: 0.55 })

    // Pill: 34 from the bottom, Sora 800 17 px, tracking -1 %, padding 12 × 22, radius 99
    expect(layout.moodGrid.pillOffset).toBe(34)
    expect(typography.moodPill).toEqual({ fontFamily: 'Sora_800ExtraBold', fontSize: 17, letterSpacing: -0.17 })
    expect(layout.moodGrid.pillPadding).toEqual({ vertical: 12, horizontal: 22 })
    expect(radius.pill).toBe(99)
    expect(glass.pill.tint).toBe('rgba(10,10,16,.6)')
    expect(colors.moodPillBorder).toBe('rgba(139,124,246,.4)')
    expect(layout.moodGrid.pillGlowBlur).toBe(26)
    expect(colors.moodPillGlow).toBe('rgba(139,124,246,.22)')
    expect(colors.moodPillHighlight).toBe('rgba(255,255,255,.2)')

    // Bump: scale 1.1 for 260 ms
    expect(motion.bump).toEqual({ scale: 1.1, duration: 260 })

    // Button: 12 above it
    expect(layout.moodGrid.buttonGap).toBe(12)

    // Accessible zone centres
    expect(layout.moodGrid.zoneCentre).toBe(0.66)

    // Face: Noche features, sphere border
    expect(colors.noche).toBe('#0A0A10')
    expect(colors.moodFaceBorder).toBe('rgba(255,255,255,.4)')
    expect(layout.moodFace.viewBox).toBe(40)
    expect(layout.moodFace.sphereRadius).toBe(18)
  })
})

describe('ambient light tokens', () => {
  it('tokens_de_luz_ambiental_coinciden_con_mvp', () => {
    // Blobs, in vmax (task "Values (MVP)")
    expect(layout.ambient.blob1).toEqual({ size: 70, left: -25, top: -30, opacity: 0.28 })
    expect(layout.ambient.blob2).toEqual({ size: 55, right: -20, bottom: -18, opacity: 0.26 })
    expect(layout.ambient.vmax).toBe(100)

    // Drift: back-and-forth loops, ease-in-out
    expect(motion.drift.blob1).toEqual({ x: 7, y: 6, scale: 1.12, duration: 20000 })
    expect(motion.drift.blob2).toEqual({ x: -6, y: -7, scale: 1.08, duration: 24000 })
    expect(motion.easeInOut).toEqual([0.42, 0, 0.58, 1])

    // Vignette: centred (50%, 130%), transparent to 35% → rgba(5,5,10,.7)
    expect(layout.ambient.vignette).toMatchObject({ cx: 0.5, cy: 1.3 })
    expect(layout.ambient.vignette.stops[0]).toEqual({ offset: 0.35, opacity: 0 })
    expect(colors.vignette).toBe('rgba(5,5,10,.7)')

    // Colour: initial Neutro violeta and the amb2 factors
    expect(ambient.initial).toEqual([250, 85, 73])
    expect(ambient.amb2).toEqual({ hueShift: 30, saturation: 0.8, lightness: 0.6 })

    // Transitions: motion.ambient 1.2 s ease, motion.journey 2.5 s ease-in-out, Reduce Motion 200 ms
    expect(motion.ambientEase).toEqual([0.25, 0.1, 0.25, 1])
    expect(motion.duration.ambient).toBe(1200)
    expect(motion.duration.journey).toBe(2500)
    expect(motion.duration.reduceMotionFade).toBe(200)
  })
})

describe('clip pill tokens', () => {
  it('tokens_de_pildoras_clip_coinciden_con_diseno', () => {
    // Both pills: fill rgba(0,0,0,.45), 1 px border rgba(255,255,255,.15), pill radius
    expect(colors.clipPillFill).toBe('rgba(0,0,0,.45)')
    expect(colors.clipPillBorder).toBe('rgba(255,255,255,.15)')
    expect(radius.pill).toBe(99)

    // CLIP 11.5 px / 700, duration 11.5 px / 600
    expect(typography.clipBadge).toEqual({ fontFamily: 'Sora_600SemiBold', fontSize: 11.5, fontWeight: '700' })
    expect(typography.clipDuration).toEqual({ fontFamily: 'Sora_600SemiBold', fontSize: 11.5, fontWeight: '600' })

    // Top row 14 from the edges, dot 7 × 7, padding 6 × 11 (CLIP) and 6 × 10 (duration)
    expect(layout.clipPill).toEqual({ inset: 14, dot: 7, paddingY: 6, badgePaddingX: 11, durationPaddingX: 10 })
  })
})
