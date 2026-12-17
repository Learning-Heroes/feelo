import { readSourceFiles } from '@/testing/readSourceFiles'

// Criterion 17: the tab bar, glass surface and tab routes read every colour, radius and
// duration from src/theme/ (SVG path data excepted) and never reach the network.
// Suggest flow (criterion 14): the same holds for src/features/suggest/ and PrimaryButton.
// Mood grid (criterion 14): MoodGrid is covered by SUGGEST_DIR; MoodFace is listed here.
// Ambient light (criterion 11): AmbientLight, useAmbient and the screens it made transparent.
// Profile (criterion 8): every source of src/features/profile/; opacity and font weight checked too.
const SUGGEST_DIR = 'src/features/suggest/'
const HOOKS_DIR = 'src/hooks'
const DISCOVER_DIR = 'src/features/discover'
const PROFILE_DIR = 'src/features/profile/'

const SCANNED = [
  'src/components/GlassTabBar.tsx',
  'src/components/GlassSurface.tsx',
  'src/components/useGlassTabBarHeight.ts',
  'src/components/ScreenTitle.tsx',
  'src/components/Wordmark.tsx',
  'src/components/DiscoverIcon.tsx',
  'src/components/SuggestIcon.tsx',
  'src/components/ProfileIcon.tsx',
  'src/components/PrimaryButton.tsx',
  'src/components/MoodFace.tsx',
  'src/components/AmbientLight.tsx',
  `${HOOKS_DIR}/useAmbient.tsx`,
  `${DISCOVER_DIR}/DiscoverScreen.tsx`,
  `${SUGGEST_DIR}SuggestScreen.tsx`,
  `${SUGGEST_DIR}SuggestHeader.tsx`,
  `${SUGGEST_DIR}SuggestStage.tsx`,
  `${SUGGEST_DIR}SuggestStepScreen.tsx`,
  `${SUGGEST_DIR}useSuggestFlow.ts`,
  // Suggest steps 2 and 3 (criterion 11).
  `${SUGGEST_DIR}IntentStep.tsx`,
  `${SUGGEST_DIR}FormatStep.tsx`,
  `${SUGGEST_DIR}IntentIcon.tsx`,
  `${SUGGEST_DIR}targetMood.ts`,
  // Suggest step 4 (criterion 8): TimeSlider here; TimeStep and formatTime are in SUGGEST_DIR.
  'src/components/TimeSlider.tsx',
  `${SUGGEST_DIR}TimeStep.tsx`,
  `${SUGGEST_DIR}formatTime.ts`,
  // Profile view (criterion 8).
  `${PROFILE_DIR}ProfileScreen.tsx`,
  `${PROFILE_DIR}ProfileHeader.tsx`,
  `${PROFILE_DIR}StatsRow.tsx`,
  `${PROFILE_DIR}PlatformToggles.tsx`,
  `${PROFILE_DIR}HistoryList.tsx`,
  `${PROFILE_DIR}PlanCard.tsx`,
  `${PROFILE_DIR}SettingsList.tsx`,
  `${PROFILE_DIR}profileCopy.ts`,
]

const isTest = (path: string) => /\.test\.tsx?$/.test(path)

const LITERALS: [string, RegExp][] = [
  ['hex colour', /#[0-9a-fA-F]{3,8}\b/],
  ['rgb/hsl colour', /\b(rgba?|hsla?)\(/],
  ['radius', /[rR]adius\s*:\s*-?\d/],
  ['duration', /duration\s*:\s*\d/],
  ['delay', /delay\s*:\s*\d/],
  [
    'size',
    // A style key (not a property access such as `tap.scale : 1`) set to a non-zero number.
    /(?<![.\w])(width|height|minWidth|minHeight|maxWidth|maxHeight|fontSize|lineHeight|letterSpacing|gap|padding\w*|margin\w*|top|bottom|left|right|offset[XY]|translate[XY]|scale)\s*:\s*-?(?!0(?![.\d]))\d/,
  ],
  // A fractional opacity (0 and 1 are on/off states, not design values) and any font weight:
  // the font family carries the weight.
  ['opacity', /(?<![.\w])opacity\s*[:=]\s*\{?\s*\d*\.\d/],
  ['font weight', /fontWeight\s*:/],
]

function scannedFiles() {
  return readSourceFiles('src/components', 'app/(app)/(tabs)', SUGGEST_DIR, HOOKS_DIR, DISCOVER_DIR, PROFILE_DIR).filter(
    (file) =>
      SCANNED.includes(file.path) ||
      file.path.startsWith('app/(app)/(tabs)/') ||
      ((file.path.startsWith(SUGGEST_DIR) || file.path.startsWith(PROFILE_DIR)) && !isTest(file.path)),
  )
}

describe('tab bar sources', () => {
  it('escanea_todos_los_ficheros_de_la_tarea', () => {
    const paths = scannedFiles().map((file) => file.path)
    expect(paths).toEqual(expect.arrayContaining([...SCANNED, 'app/(app)/(tabs)/_layout.tsx']))
  })

  it('sin_literales_fuera_de_theme', () => {
    const offences = scannedFiles().flatMap((file) =>
      LITERALS.filter(([, pattern]) => pattern.test(file.content)).map(([kind]) => `${file.path}: ${kind}`),
    )

    expect(offences).toEqual([])
  })

  it('sin_cliente_de_supabase_ni_fetch', () => {
    const offences = scannedFiles()
      .filter((file) => /@\/lib\/supabase|\bfetch\(/.test(file.content))
      .map((file) => file.path)

    expect(offences).toEqual([])
  })
})
