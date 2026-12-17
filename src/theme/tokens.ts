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
  // Suggest step 2 (task "Step 2 layout"): intent icon box fill.
  intentIconBox: 'rgba(255,255,255,.08)',
  // Suggest step 3 (task "Step 3"): duel card gradients, border, shadow, sheen overlay, subtitle
  // and the "O" pill.
  duelMovie: ['#8B7CF6', '#2a2150'],
  duelSeries: ['#5b7ce0', '#1a2250'],
  duelBorder: 'rgba(255,255,255,.13)',
  duelShadow: 'rgba(0,0,0,.4)',
  duelSheen: ['rgba(255,255,255,.12)', 'transparent', 'rgba(0,0,0,.4)'],
  duelSubtitle: 'rgba(255,255,255,.75)',
  vsFill: 'rgba(255,255,255,.06)',
  vsBorder: 'rgba(255,255,255,.1)',
  // Suggest step 4 (task "Valores (MVP)"): big value glow, track gradient (left → right), thumb
  // border, drop shadow and glow. The thumb sphere is white → lavanda → violetaDeep.
  timeValueGlow: 'rgba(139,124,246,.4)',
  timeTrack: ['rgba(139,124,246,.7)', 'rgba(255,255,255,.12)'],
  timeThumbBorder: 'rgba(255,255,255,.7)',
  timeThumbShadow: 'rgba(0,0,0,.4)',
  timeThumbGlow: 'rgba(139,124,246,.55)',
  // Suggest result (task "Result screen", values of feelo-app.html): poster bottom fade, match
  // pill, chip border, platform button shadow and highlight, ghost button and alt badge fills.
  posterFade: ['transparent', 'rgba(10,10,16,.92)'],
  matchFill: 'rgba(0,0,0,.45)',
  matchBorder: 'rgba(255,255,255,.2)',
  chipBorder: 'rgba(255,255,255,.12)',
  watchShadow: 'rgba(0,0,0,.35)',
  watchHighlight: 'rgba(255,255,255,.35)',
  ghostFill: 'rgba(255,255,255,.06)',
  altBadgeFill: 'rgba(0,0,0,.5)',
  // Profile (task "Valores (MVP, del HTML)"): border of an active platform toggle.
  platformOnBorder: 'rgba(139,124,246,.45)',
  // Discover card top pills, CLIP and duration (prototype .live / .dur): fill and 1 px border.
  clipPillFill: 'rgba(0,0,0,.45)',
  clipPillBorder: 'rgba(255,255,255,.15)',
} as const

export const radius = {
  sm: 8,
  // Suggest result alternative cards (prototype --r-md).
  md: 18,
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
  bold: 'Sora_700Bold',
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
  // Suggest step 2 intent cards: title Sora 800 16 px, subtitle 12.5 px.
  intentTitle: { fontFamily: fonts.extrabold, fontSize: 16 },
  intentSubtitle: { fontFamily: fonts.regular, fontSize: 12.5 },
  // Suggest step 3 duel cards: emoji 38 px, title Sora 800 20 px, subtitle 12.5 px; "O" pill
  // Sora 800 12 px with 10 % tracking.
  duelEmoji: { fontSize: 38 },
  duelTitle: { fontFamily: fonts.extrabold, fontSize: 20 },
  duelSubtitle: { fontFamily: fonts.regular, fontSize: 12.5 },
  vs: { fontFamily: fonts.extrabold, fontSize: 12, letterSpacing: 1.2 },
  // Suggest step 4: big value Sora 800 40 px with -3 % tracking; scale Sora 600 11.5 px.
  timeValue: { fontFamily: fonts.extrabold, fontSize: 40, letterSpacing: -1.2 },
  timeScale: { fontFamily: fonts.semibold, fontSize: 11.5 },
  // Suggest result (task "Result screen"): poster emoji 56, badge 11 px 800, title Sora 800 21 px
  // (-2 % tracking), attribution 10.5 px; alternatives: emoji 28, title 11.5 px, genre 10 px.
  posterEmoji: { fontSize: 56 },
  resultBadge: { fontFamily: fonts.extrabold, fontSize: 11 },
  resultMatch: { fontFamily: fonts.extrabold, fontSize: 12 },
  resultMeta: { fontFamily: fonts.semibold, fontSize: 11.5 },
  resultTitle: { fontFamily: fonts.extrabold, fontSize: 21, letterSpacing: -0.42 },
  resultChip: { fontFamily: fonts.semibold, fontSize: 11.5 },
  resultWhy: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18.125 },
  resultWhyBold: { fontFamily: fonts.extrabold },
  resultWatch: { fontFamily: fonts.extrabold, fontSize: 15 },
  attribution: { fontFamily: fonts.regular, fontSize: 10.5 },
  altHeadTitle: { fontFamily: fonts.extrabold, fontSize: 13 },
  altHeadSubtitle: { fontFamily: fonts.regular, fontSize: 11 },
  altEmoji: { fontSize: 28 },
  altBadge: { fontFamily: fonts.extrabold, fontSize: 10 },
  altTitle: { fontFamily: fonts.extrabold, fontSize: 11.5 },
  altGenre: { fontFamily: fonts.regular, fontSize: 10 },
  ghostButton: { fontFamily: fonts.extrabold, fontSize: 14 },
  // Profile (task "Valores (MVP, del HTML)"): name Sora 800 19 px; stat number 22 px 800, label
  // 11 px 600; section titles 13 px 700; history title
  // 14 px and meta 11.5 px. The rest follows the prototype's #view-perfil.
  profileName: { fontFamily: fonts.extrabold, fontSize: 19 },
  profileHandle: { fontFamily: fonts.regular, fontSize: 12.5 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 22 },
  statLabel: { fontFamily: fonts.semibold, fontSize: 11 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 13 },
  platformName: { fontFamily: fonts.semibold, fontSize: 12.5 },
  platformInitial: { fontFamily: fonts.extrabold, fontSize: 11 },
  historyTitle: { fontFamily: fonts.semibold, fontSize: 14 },
  historyMeta: { fontFamily: fonts.regular, fontSize: 11.5 },
  historyEmoji: { fontSize: 20 },
  historyEmpty: { fontFamily: fonts.regular, fontSize: 13 },
  planTitle: { fontFamily: fonts.extrabold, fontSize: 16 },
  planBadge: { fontFamily: fonts.extrabold, fontSize: 11 },
  planText: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 18.75 },
  settingsRow: { fontFamily: fonts.semibold, fontSize: 14 },
  chevron: { fontFamily: fonts.regular, fontSize: 16 },
  // Discover card top pills: CLIP 11.5 px / 700, duration 11.5 px / 600.
  clipBadge: { fontFamily: fonts.semibold, fontSize: 11.5, fontWeight: '700' },
  clipDuration: { fontFamily: fonts.semibold, fontSize: 11.5, fontWeight: '600' },
} as const

export const layout = {
  cardMaxWidth: 420,
  progressHeight: 3,
  platformDot: 8,
  clipAspectRatio: 16 / 9,
  // Discover card top pills: row inset from the clip's top and sides, CLIP dot size, padding.
  clipPill: { inset: 14, dot: 7, paddingY: 6, badgePaddingX: 11, durationPaddingX: 10 },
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
  // Suggest step 2 (task "Step 2 layout"): list gap, card row gap and padding, icon box and icon.
  intentList: { gap: 12 },
  intentCard: {
    gap: 14,
    paddingVertical: 17,
    paddingHorizontal: 18,
    iconBox: 50,
    iconBoxRadius: 16,
    icon: 26,
  },
  // Suggest step 3 (task "Step 3"): duel column gap, card size and shadow, gradient angle in
  // degrees (CSS convention: 0 = to top, clockwise), sheen stops and the "O" pill padding.
  duel: {
    gap: 12,
    maxHeight: 190,
    padding: 18,
    gradientAngle: 150,
    shadow: { offsetY: 16, blur: 36 },
    sheenStops: [0, 0.3, 1],
    vsPadding: { vertical: 5, horizontal: 13 },
  },
  // Suggest step 4 (task "Valores (MVP)"): glass box (column gap, padding 28 × 24), value glow
  // blur and the button's top margin.
  timeBox: { gap: 26, paddingVertical: 28, paddingHorizontal: 24, valueGlowBlur: 26, buttonGap: 12 },
  // Time slider: track height and radius; thumb size, radial gradient (centre 35 % / 30 %, stops
  // white → lavanda at 40 % → violetaDeep), drop shadow and glow. Hit area = touchTarget.
  timeSlider: {
    trackHeight: 6,
    trackRadius: 3,
    thumb: 32,
    thumbGradient: { cx: '35%', cy: '30%', offsets: [0, 0.4, 1] },
    thumbShadow: { offsetY: 4, blur: 14 },
    thumbGlowBlur: 24,
  },
  // Suggest result (task "Result screen"; spacing from feelo-app.html): hero poster 140 high with a
  // 150° gradient (CSS convention) and a bottom fade from 40 %; alternatives 100 wide, poster 64.
  result: {
    gap: 12,
    posterHeight: 140,
    posterGradientAngle: 150,
    posterFadeStops: [0.4, 1],
    badgeInset: 11,
    badgePadding: { vertical: 6, horizontal: 11 },
    bodyPadding: { top: 13, horizontal: 16, bottom: 15 },
    titleGap: { top: 2, bottom: 6 },
    chipGap: 7,
    chipPadding: { vertical: 5, horizontal: 10 },
    watchGap: 12,
    watchPadding: 14,
    watchShadow: { offsetY: 10, blur: 24 },
    attributionGap: 8,
    altGap: 9,
    altCardWidth: 100,
    altPosterHeight: 64,
    altBadgeInset: { bottom: 4, right: 5 },
    altBadgePadding: { vertical: 2, horizontal: 6 },
    altInfoPadding: { top: 7, horizontal: 8, bottom: 9 },
    altHeadPadding: 3,
    buttonGap: 9,
    ghostPadding: 13,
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
  // Profile (task "Valores (MVP, del HTML)"): avatar 62, inactive platform opacity 0.45, history
  // thumb 44 radius 12, left reaction rotated 180°. Gaps and paddings from the prototype.
  profile: {
    gap: 12,
    cardPadding: 16,
    headerGap: 14,
    avatar: 62,
    statsGap: 10,
    statPadding: { vertical: 14, horizontal: 6 },
    platformGrid: { gap: 9, padding: 14 },
    platformToggle: { gap: 7, paddingVertical: 8, paddingLeft: 8, paddingRight: 13, offOpacity: 0.45 },
    platformInitial: 24,
    historyItem: { gap: 12, paddingVertical: 11, paddingHorizontal: 14 },
    historyThumb: { size: 44, radius: 12, start: { x: 0, y: 0 }, end: { x: 1, y: 1 } },
    historyEmptyPadding: 20,
    reactionIcon: 22,
    reactionLeftRotate: '180deg',
    planTitleGap: 5,
    badgePadding: { vertical: 5, horizontal: 10 },
    settingsRow: { gap: 12, paddingVertical: 13, paddingHorizontal: 15 },
    settingsIconBox: { size: 30, radius: 9 },
    settingsIcon: 17,
    // Darker band of the card icon (HTML opacity .6).
    cardCutoutOpacity: 0.6,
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
  // Suggest steps 2 and 3 entry with motion.spring: intent cards rise (opacity, translateY →
  // 0), duel cards pop (opacity, scale → 1). Delays per card in ms, in order.
  entry: { duration: 500 },
  intentEntry: { offsetY: 20, delays: [50, 130, 210] },
  duelEntry: { scale: 0.94, delays: [50, 160] },
  // Press feedback of the intent and duel cards, with motion.spring over duration.press.
  cardPress: { intent: 0.97, duel: 0.965 },
  // Suggest result (task "Result screen"): the hero enters with motion.spring over 0.55 s (scale
  // from heroScale + opacity); alternatives rise one after another, stagger × index ms apart. The
  // platform button reads "Abriendo …" for opening ms.
  result: {
    heroEntry: 550,
    heroScale: 0.97,
    altEntry: 500,
    altOffsetY: 14,
    stagger: 60,
    opening: 1400,
  },
} as const

// Ambient light colour (task "Values (MVP)"), HSL. amb1 = hsl(h, s, l);
// amb2 = hsl((h + hueShift) mod hueTurn, s × saturation, l × lightness).
export const ambient = {
  // Neutro violeta.
  initial: [250, 85, 73],
  amb2: { hueShift: 30, saturation: 0.8, lightness: 0.6 },
  hueTurn: 360,
} as const

// Suggest step 4 available time, in minutes (task "Rango"). max means "3 h or more".
export const timeRange = {
  min: 15,
  max: 190,
  step: 5,
  initial: 90,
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
