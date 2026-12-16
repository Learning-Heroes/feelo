// Design tokens from the Brand book v0.2 (§4 colour, §5 type, §10 components).
export const colors = {
  noche: '#0A0A10',
  violeta: '#8B7CF6',
  texto1: '#F2F1F7',
  texto2: 'rgba(242,241,247,.62)',
  texto3: 'rgba(242,241,247,.34)',
  // Niebla fill without blur: solid surface until GlassSurface exists.
  surface: 'rgba(255,255,255,.07)',
  surfaceBorder: 'rgba(255,255,255,.13)',
  // Not in the Brand book: placeholder for a clip with no video yet.
  clipPlaceholder: '#1C1830',
  chip: 'rgba(255,255,255,.08)',
  track: 'rgba(255,255,255,.16)',
  scrim: 'rgba(10,10,16,.6)',
  // Not in the Brand book: provisional red for form and auth errors (Toni, 2026-10-27).
  error: '#FF6B6B',
  // Active tab bar item (Brand book §10, prototype feelo-app.html).
  lavanda: '#B9AFFF',
  // 1 px inner top highlight on glass surfaces.
  highlight: 'rgba(255,255,255,.22)',
  // Swiper reaction colours (prototype feelo-app.html).
  paz: '#7DDCC8',
  tension: '#E8506E',
  euforia: '#FFAF5F',
  violetaDim: 'rgba(139,124,246,.16)',
  violetaBorder: 'rgba(139,124,246,.3)',
  // Deep end of the vivid CTA gradient lavanda → violetaDeep (Brand book §4.1, prototype --vdeep).
  violetaDeep: '#6C5CE0',
  white: '#FFFFFF',
  // Suggest flow progress dot, off state.
  dotOff: 'rgba(255,255,255,.2)',
  // Primary button (Brand book §10): drop shadow and 1 px inner top highlight.
  buttonShadow: 'rgba(139,124,246,.35)',
  buttonHighlight: 'rgba(255,255,255,.5)',
  // Suggest mood grid (task "Valores visuales"): quadrant lines and bubble drop shadow.
  moodGridLine: 'rgba(255,255,255,.08)',
  moodBubbleShadow: 'rgba(0,0,0,.45)',
  // Mood pill: border, outer glow and 1 px inner top highlight.
  moodPillBorder: 'rgba(139,124,246,.4)',
  moodPillGlow: 'rgba(139,124,246,.22)',
  moodPillHighlight: 'rgba(255,255,255,.2)',
  // MoodFace sphere border (task "Color y cara").
  moodFaceBorder: 'rgba(255,255,255,.4)',
  // Ambient light (task "Values (MVP)"): vignette edge colour, and the screen backgrounds that let
  // the light show through.
  vignette: 'rgba(5,5,10,.7)',
  transparent: 'transparent',
  // Suggest step 2 (task "Paso 2 · Intención"): icon box fill.
  intentIconBox: 'rgba(255,255,255,.08)',
  // Suggest step 3 (task "Paso 3 · Formato"): 150° card gradients, the shine laid over them
  // (to transparent at duelShineLocations[1]), card shadow and subtitle, and the "O" pill.
  duelMovie: ['#8B7CF6', '#2a2150'],
  duelSeries: ['#5b7ce0', '#1a2250'],
  duelShine: ['rgba(255,255,255,.12)', 'transparent', 'rgba(0,0,0,.4)'],
  duelShadow: 'rgba(0,0,0,.4)',
  duelSubtitle: 'rgba(255,255,255,.75)',
  duelOr: 'rgba(255,255,255,.06)',
  duelOrBorder: 'rgba(255,255,255,.1)',
} as const

export const radius = {
  sm: 8,
  card: 26,
  pill: 99,
  dot: 3,
} as const

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const

export const fonts = {
  regular: 'Sora_400Regular',
  semibold: 'Sora_600SemiBold',
  extrabold: 'Sora_800ExtraBold',
} as const

export const typography = {
  title: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, letterSpacing: -0.48 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  tabLabel: { fontFamily: fonts.semibold, fontSize: 10.5 },
  overlay: { fontFamily: fonts.extrabold, fontSize: 16 },
  toast: { fontFamily: fonts.semibold, fontSize: 13.5 },
  counter: { fontFamily: fonts.semibold, fontSize: 12 },
  legend: { fontFamily: fonts.semibold, fontSize: 10.5 },
  // Suggest flow step texts: tracking -2 % and line heights 1.15 / 1.4 in px.
  stepTag: { fontFamily: fonts.semibold, fontSize: 12 },
  stepTitle: { fontFamily: fonts.extrabold, fontSize: 23, letterSpacing: -0.46, lineHeight: 26.45 },
  stepSubtitle: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19.6 },
  button: { fontFamily: fonts.extrabold, fontSize: 16 },
  // Mood grid axes (Sora 600 11.5 px) and state pill (Sora 800 17 px, tracking -1 %).
  moodAxis: { fontFamily: fonts.semibold, fontSize: 11.5 },
  moodPill: { fontFamily: fonts.extrabold, fontSize: 17, letterSpacing: -0.17 },
  // Suggest step 2 cards: title Sora 800 16 px, subtitle 12.5 px.
  intentTitle: { fontFamily: fonts.extrabold, fontSize: 16 },
  intentSubtitle: { fontFamily: fonts.regular, fontSize: 12.5 },
  // Suggest step 3 cards (emoji 38 px, title Sora 800 20 px, subtitle 12.5 px) and the "O" pill
  // (Sora 800 12 px, tracking 10 %).
  duelEmoji: { fontSize: 38 },
  duelTitle: { fontFamily: fonts.extrabold, fontSize: 20 },
  duelSubtitle: { fontFamily: fonts.regular, fontSize: 12.5 },
  duelOr: { fontFamily: fonts.extrabold, fontSize: 12, letterSpacing: 1.2 },
} as const

export const layout = {
  cardMaxWidth: 420,
  progressHeight: 3,
  platformDot: 8,
  clipAspectRatio: 16 / 9,
  // Minimum touch target (a11y).
  touchTarget: 44,
  // Suggest flow progress dots: off size, on width and gap.
  dot: 6,
  dotActiveWidth: 18,
  dotGap: 6,
  // Bottom margins of the step label, title and subtitle.
  stepTagGap: 6,
  stepTitleGap: 4,
  stepSubtitleGap: 14,
  buttonPadding: 15,
  buttonShadow: { offsetY: 10, blur: 26 },
  // Suggest step 1 mood grid (task "Posición → valores" and "Valores visuales").
  moodGrid: {
    // Useful inner margin on the 4 sides: the bubble never leaves that rectangle.
    pad: 44,
    bubble: 76,
    axisOffset: 12,
    // Vertical axes: left reads bottom to top (rotated 180° from the right one).
    axisRotation: { left: '-90deg', right: '90deg' },
    pillOffset: 34,
    pillPadding: { vertical: 12, horizontal: 22 },
    pillGlowBlur: 26,
    buttonGap: 12,
    line: { width: 1, inset: '8%', opacity: 0.5 },
    bubbleShadow: { offsetY: 10, blur: 24 },
    bubbleGlow: { blur: 22, alpha: 0.55 },
    // Centres of the 9 accessible zones: v and a in {-0.66, 0, 0.66}.
    zoneCentre: 0.66,
  },
  // MoodFace geometry in its 40 × 40 viewBox (task "Color y cara", the prototype's faceSVG).
  moodFace: {
    viewBox: 40,
    sphereRadius: 18,
    gradient: {
      cx: '35%',
      cy: '30%',
      // Stops: white at .95 → colour → colour at .8.
      offsets: [0, 0.3, 1],
      highlightOpacity: 0.95,
      edgeOpacity: 0.8,
    },
    // Mouth: M left (y − end·v) Q centre (y + control·v) right (y − end·v).
    mouth: { left: 14, centre: 20, right: 26, y: 26, endFactor: 2.8, controlFactor: 7, stroke: 2.4 },
    // Eyes: x left/right, y = y + droop·max(0, −a), r = radius + grow·max(0, a).
    eye: { left: 14, right: 26, y: 16, droop: 2, radius: 1.6, grow: 1.6 },
    brows: ['M10.5 12l6 2', 'M29.5 12l-6 2'],
    browStroke: 2.2,
    closedEyes: ['M11 16q3 2 6 0', 'M23 16q3 2 6 0'],
    closedEyeStroke: 2.4,
  },
  // Ambient light behind the tabs (task "Values (MVP)"). Sizes and offsets in vmax.
  ambient: {
    // vmax = max(screen width, screen height) / 100.
    vmax: 100,
    blob1: { size: 70, left: -25, top: -30, opacity: 0.28 },
    blob2: { size: 55, right: -20, bottom: -18, opacity: 0.26 },
    // Very soft edges (equiv. blur 80) as a radial gradient: blob opacity from centre to edge.
    fade: [
      { offset: 0, opacity: 1 },
      { offset: 1, opacity: 0 },
    ],
    // Elliptical radial gradient centred (50%, 130%) of the screen: transparent to 35% → colors.vignette.
    vignette: {
      cx: 0.5,
      cy: 1.3,
      stops: [
        { offset: 0.35, opacity: 0 },
        { offset: 1, opacity: 1 },
      ],
    },
  },
  // Suggest step 2 (task "Paso 2 · Intención"): list gap, card row gap and padding, icon box and
  // icon. Icons are drawn in a viewBox × viewBox box.
  intent: {
    listGap: 12,
    cardGap: 14,
    cardPadding: { vertical: 17, horizontal: 18 },
    iconBox: 50,
    iconBoxRadius: 16,
    icon: 26,
    viewBox: 24,
    // Dice: rounded square and 3 dots on the diagonal, in viewBox units.
    dice: {
      rect: { x: 3, y: 3, size: 18, radius: 5 },
      dotRadius: 1.6,
      dots: [
        { x: 8.5, y: 8.5 },
        { x: 12, y: 12 },
        { x: 15.5, y: 15.5 },
      ],
    },
  },
  // Suggest step 3 (task "Paso 3 · Formato"): duel gap, cards (max height, padding, shadow) and
  // the "O" pill padding. The 150° CSS gradient as expo-linear-gradient start/end points.
  duel: {
    gap: 12,
    cardMaxHeight: 190,
    cardPadding: 18,
    shadow: { offsetY: 16, blur: 36 },
    gradientStart: { x: 0.25, y: 0.067 },
    gradientEnd: { x: 0.75, y: 0.933 },
    shineLocations: [0, 0.3, 1],
    orPadding: { vertical: 5, horizontal: 13 },
  },
} as const

// Brand book §9: cubic-bezier control points of motion.spring, and durations in ms.
export const motion = {
  spring: [0.3, 1.25, 0.4, 1],
  exit: [0.25, 0.8, 0.25, 1],
  // cubic-bezier(.25,.8,.25,1): opacity of the Suggest step screens.
  ease: [0.25, 0.8, 0.25, 1],
  duration: {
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
    // motion.ambient ("nunca más rápido") and motion.journey.
    ambient: 1200,
    journey: 2500,
  },
  // CSS `ease` (motion.ambient) and `ease-in-out` (motion.journey and the ambient drift).
  ambientEase: [0.25, 0.1, 0.25, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  // Ambient blobs drift back and forth to translate(x vmax, y vmax) scale(scale), duration in ms.
  drift: {
    blob1: { x: 7, y: 6, scale: 1.12, duration: 20000 },
    blob2: { x: -6, y: -7, scale: 1.08, duration: 24000 },
  },
  // Inactive Suggest step screens: lateral offset and scale.
  step: { offset: 50, scale: 0.97 },
  // Press feedback of the primary button.
  tap: { scale: 0.96, duration: 250 },
  // Mood pill bump when its word changes: scale with motion.spring for 260 ms, then back to 1.
  bump: { scale: 1.1, duration: 260 },
  // Brand book §9: "continuo, ligado al gesto". No duration: the face and colour are a pure
  // function of the bubble position and follow the finger with no tween.
  morph: { mode: 'continuous', drivenBy: 'gesture' },
  // Suggest step 2 cards: enter (opacity 0 → 1, translateY → 0) with motion.spring, one delay per
  // card, and scale down on press. Not motion.step (other meaning) nor motion.tap (.96).
  intent: { entry: { duration: 500, translateY: 20, delays: [50, 130, 210] }, pressScale: 0.97 },
  // Suggest step 3 cards: enter (opacity 0 → 1, scale → 1), one delay per card, press scale.
  duel: { entry: { duration: 500, scale: 0.94, delays: [50, 160] }, pressScale: 0.965 },
} as const

// Ambient light colour (task "Values (MVP)"), HSL. amb1 = hsl(h, s, l);
// amb2 = hsl((h + hueShift) mod hueTurn, s × saturation, l × lightness).
export const ambient = {
  // Neutro violeta.
  initial: [250, 85, 73],
  amb2: { hueShift: 30, saturation: 0.8, lightness: 0.6 },
  hueTurn: 360,
} as const

// Glass surface variants: tint for the blur fallback, solid for Reduce Transparency.
export const glass = {
  borderWidth: 1,
  bar: {
    tint: colors.scrim,
    border: colors.surfaceBorder,
    solid: colors.noche,
    // Approximates CSS blur(28px); tune on device.
    blurIntensity: 60,
    highlight: colors.highlight,
  },
  // Mood grid panel: the Niebla surface of the Brand book.
  panel: {
    tint: colors.surface,
    border: colors.surfaceBorder,
    solid: colors.noche,
    blurIntensity: 60,
    highlight: colors.highlight,
  },
  // Mood state pill (task "Píldora de estado").
  pill: {
    tint: colors.scrim,
    border: colors.moodPillBorder,
    solid: colors.noche,
    // Approximates CSS blur(14px), half of the bar's; tune on device.
    blurIntensity: 30,
    highlight: colors.moodPillHighlight,
  },
  toast: {
    tint: 'rgba(10,10,16,.75)',
    border: colors.surfaceBorder,
    solid: colors.noche,
    blurIntensity: 40,
    highlight: colors.highlight,
  },
  overlayRight: {
    tint: 'rgba(20,70,60,.5)',
    border: colors.paz,
    solid: '#14463C',
    blurIntensity: 25,
    highlight: colors.highlight,
  },
  overlayLeft: {
    tint: 'rgba(90,20,35,.5)',
    border: colors.tension,
    solid: '#5A1423',
    blurIntensity: 25,
    highlight: colors.highlight,
  },
  overlayUp: {
    tint: 'rgba(90,60,20,.5)',
    border: colors.euforia,
    solid: '#5A3C14',
    blurIntensity: 25,
    highlight: colors.highlight,
  },
  overlayDown: {
    tint: 'rgba(50,40,100,.5)',
    border: colors.lavanda,
    solid: '#322864',
    blurIntensity: 25,
    highlight: colors.highlight,
  },
} as const

// Floating tab bar (prototype feelo-app.html, "tab bar" block).
export const tabBar = {
  height: 64,
  wrapTop: 10,
  wrapSide: 26,
  wrapMinBottom: 14,
  scalePressed: 1.04,
  scaleDragging: 1.06,
  // A still press up to this long (ms) still counts as a tap on release.
  tapMaxDuration: 10000,
  shadow: { offsetY: 18, blur: 40, color: 'rgba(0,0,0,.55)' },
  indicator: {
    inset: 6,
    offset: 4,
    shrink: 8,
    gradient: ['rgba(185,175,255,.22)', 'rgba(139,124,246,.08)'],
    border: 'rgba(139,124,246,.4)',
    glow: { offsetY: 4, blur: 18, color: 'rgba(139,124,246,.25)' },
    highlight: 'rgba(255,255,255,.25)',
  },
  item: {
    gap: 3,
    iconSize: 24,
    iconActiveScale: 1.1,
    iconActiveLift: -1,
    cutoutOpacity: 0.55,
  },
} as const

// Discover swiper: thresholds in px, factors unitless, rotation in degrees.
export const swipe = {
  threshold: 90,
  overlayMin: 20,
  dragRotate: 0.05,
  exitRotate: 0.06,
  exitX: 600,
  exitY: 800,
  exitOtherAxisFactor: 2,
  // Ms between a registered swipe and the deck advancing.
  advanceDelay: 280,
} as const

// Stacked deck: slot 0 is the top card.
export const deck = {
  slots: [
    { scale: 1, y: 0, opacity: 1 },
    { scale: 0.96, y: 13, opacity: 0.8 },
    { scale: 0.92, y: 26, opacity: 0.55 },
  ],
} as const

// Swipe overlays: `anchor` is the wrapper edge the pill is offset from.
export const overlay = {
  borderWidth: 1.5,
  paddingX: 18,
  paddingY: 10,
  right: { color: colors.paz, background: 'rgba(20,70,60,.5)', anchor: 'left', offset: 18, rotate: -8 },
  left: { color: colors.tension, background: 'rgba(90,20,35,.5)', anchor: 'right', offset: 18, rotate: 8 },
  up: { color: colors.euforia, background: 'rgba(90,60,20,.5)', anchor: 'bottom', offset: 110, rotate: -4 },
  down: { color: colors.lavanda, background: 'rgba(50,40,100,.5)', anchor: 'top', offset: 70, rotate: 3 },
} as const

export const toast = {
  top: 14,
  offscreen: 70,
  paddingX: 18,
  paddingY: 10,
} as const

export const counter = {
  paddingX: 12,
  paddingY: 6,
} as const

export const legend = {
  emojiSize: 14,
} as const

export const discoverHeader = {
  padding: { top: 4, x: 2, bottom: 12 },
} as const

// Wordmark proportions are in em units of `fontSize`, as in the prototype.
export const wordmark = {
  fontSize: 24,
  letterSpacing: -1.2,
  orbSize: 0.62,
  orbGap: 0.06,
  orbDrop: 0.02,
  orbCenter: [0.35, 0.3],
  orbStops: [
    [0, '#FFFFFF'],
    [0.35, colors.lavanda],
    [0.8, colors.violetaDeep],
  ],
  glow: { color: 'rgba(139,124,246,.55)', radius: 0.4 },
} as const
