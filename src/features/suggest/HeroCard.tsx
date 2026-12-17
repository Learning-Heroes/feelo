import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useRef, useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { StyleSheet, useUnistyles } from 'react-native-unistyles'

import { GlassSurface } from '@/components/GlassSurface'
import { matchLabel } from '@/features/suggest/matchLabel'
import type { Suggestion } from '@/features/suggest/rankSuggestions'
import type { Intent, Mood } from '@/features/suggest/useSuggestFlow'
import type { CatalogItem } from '@/lib/mocks/catalog'
import { genres } from '@/lib/mocks/genres'
import { type PlatformKey, platforms } from '@/lib/mocks/platforms'
import { moodWord } from '@/lib/mood'

// No i18n yet (Decision 001 = decisions/0002): the task's result texts as constants.
const TOP_MATCH = 'Top match'
const ATTRIBUTION = 'Disponibilidad por JustWatch'
const FORMAT_LABEL: Record<CatalogItem['type'], string> = { movie: 'Película', series: 'Serie' }
const INTENT_TEXT: Record<Intent, string> = {
  repair: 'quieres subir el ánimo',
  congruent: 'quieres algo acorde a tu mood',
  explore: 'te apetece sorpresa',
}
const watchLabel = (platform: string) => `▶ Ver en ${platform}`
const openingLabel = (platform: string) => `Abriendo ${platform}…`

/** Start and end points (0–1 of the box) of a linear gradient. */
export interface GradientPoints {
  start: { x: number; y: number }
  end: { x: number; y: number }
}

/** The title's platforms the user has; if none, the title's first one. */
function shownPlatforms(title: CatalogItem, userPlatforms: ReadonlySet<PlatformKey>): PlatformKey[] {
  const owned = title.platforms.filter((p) => userPlatforms.has(p))
  if (owned.length > 0) return owned
  return title.platforms.slice(0, 1)
}

export interface HeroCardProps {
  suggestion: Suggestion
  /** True when the hero is the ranking's first title: shows the "Top match" badge. */
  topMatch: boolean
  mood: Mood
  intent: Intent
  userPlatforms: ReadonlySet<PlatformKey>
  gradient: GradientPoints
}

// The suggested title on glass: poster with badge and match, meta, title, chips, why text and the
// platform button. Enters with motion.spring over 0.55 s (scale + opacity); Reduce Motion fades.
export function HeroCard({ suggestion, topMatch, mood, intent, userPlatforms, gradient }: HeroCardProps) {
  const { theme } = useUnistyles()
  const reduceMotion = useReducedMotion()
  const progress = useSharedValue(0)
  const { title, match } = suggestion
  const shown = shownPlatforms(title, userPlatforms)
  const platform = shown[0] === undefined ? undefined : platforms[shown[0]]

  const { duration, spring, result } = theme.motion

  useEffect(() => {
    progress.set(0)
    if (reduceMotion) {
      progress.set(withTiming(1, { duration: duration.reduceMotionFade, easing: Easing.linear }))
      return
    }
    progress.set(withTiming(1, { duration: result.heroEntry, easing: Easing.bezier(...spring) }))
  }, [reduceMotion, duration, result, spring, progress])

  const entryStyle = useAnimatedStyle(() => {
    const p = progress.get()
    if (reduceMotion) return { opacity: p }
    return { opacity: p, transform: [{ scale: result.heroScale * (1 - p) + p }] }
  }, [reduceMotion])

  return (
    <Animated.View testID="result-hero" style={entryStyle}>
      <GlassSurface variant="panel" style={styles.card}>
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={`${title.title}, ${matchLabel(match)}`}
          style={styles.poster}
        >
          <LinearGradient colors={title.gradient} start={gradient.start} end={gradient.end} style={StyleSheet.absoluteFill} />
          <LinearGradient colors={theme.colors.posterFade} locations={theme.layout.result.posterFadeStops} style={StyleSheet.absoluteFill} />
          <Text style={styles.posterEmoji}>{title.emoji}</Text>
          {topMatch ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{TOP_MATCH}</Text>
            </View>
          ) : null}
          <View style={styles.match}>
            <Text style={styles.matchText}>{matchLabel(match)}</Text>
          </View>
        </View>
        <View style={styles.body}>
          <Text style={styles.meta}>{`${FORMAT_LABEL[title.type]} · ${title.year}`}</Text>
          <Text testID="result-title" style={styles.title}>
            {title.title}
          </Text>
          <View style={styles.chips}>
            <Chip label={`${genres[title.genre].emoji} ${title.genre}`} />
            <Chip label={title.durationLabel} />
            {shown.map((key) => (
              <Chip key={key} label={platforms[key].name} />
            ))}
          </View>
          <Text testID="result-why" style={styles.why}>
            {'Estás '}
            <Text testID="result-why-bold" style={styles.whyBold}>
              {moodWord(mood.v, mood.a).toLowerCase()}
            </Text>
            {` y ${INTENT_TEXT[intent]}: `}
            <Text testID="result-why-bold" style={styles.whyBold}>
              {title.title}
            </Text>
            {' encaja con ese objetivo y con tus gustos.'}
          </Text>
          {platform === undefined ? null : <WatchButton name={platform.name} color={platform.c} />}
          <Text style={styles.attribution}>{ATTRIBUTION}</Text>
        </View>
      </GlassSurface>
    </Animated.View>
  )
}

function Chip({ label }: { label: string }) {
  return (
    <View style={styles.chip}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  )
}

interface WatchButtonProps {
  name: string
  /** Platform brand colour (mock data). */
  color: string
}

// "▶ Ver en {platform}": reads "Abriendo {platform}…" for motion.result.opening ms, then back.
// Opens nothing: no deeplink yet.
function WatchButton({ name, color }: WatchButtonProps) {
  const { theme } = useUnistyles()
  const [opening, setOpening] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current)
    },
    [],
  )

  function press() {
    if (timer.current !== null) clearTimeout(timer.current)
    setOpening(true)
    timer.current = setTimeout(() => {
      timer.current = null
      setOpening(false)
    }, theme.motion.result.opening)
  }

  const label = opening ? openingLabel(name) : watchLabel(name)

  return (
    <Pressable
      testID="result-watch"
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={press}
      style={[styles.watch, { backgroundColor: color }]}
    >
      <Text style={styles.watchText}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create((theme) => ({
  card: {
    borderRadius: theme.radius.card,
  },
  poster: {
    height: theme.layout.result.posterHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  posterEmoji: {
    ...theme.typography.posterEmoji,
  },
  badge: {
    position: 'absolute',
    top: theme.layout.result.badgeInset,
    left: theme.layout.result.badgeInset,
    paddingVertical: theme.layout.result.badgePadding.vertical,
    paddingHorizontal: theme.layout.result.badgePadding.horizontal,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.lavanda,
  },
  badgeText: {
    ...theme.typography.resultBadge,
    color: theme.colors.noche,
  },
  match: {
    position: 'absolute',
    top: theme.layout.result.badgeInset,
    right: theme.layout.result.badgeInset,
    paddingVertical: theme.layout.result.badgePadding.vertical,
    paddingHorizontal: theme.layout.result.badgePadding.horizontal,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.matchBorder,
    backgroundColor: theme.colors.matchFill,
  },
  matchText: {
    ...theme.typography.resultMatch,
    color: theme.colors.lavanda,
  },
  body: {
    paddingTop: theme.layout.result.bodyPadding.top,
    paddingHorizontal: theme.layout.result.bodyPadding.horizontal,
    paddingBottom: theme.layout.result.bodyPadding.bottom,
  },
  meta: {
    ...theme.typography.resultMeta,
    color: theme.colors.texto3,
  },
  title: {
    ...theme.typography.resultTitle,
    color: theme.colors.texto1,
    marginTop: theme.layout.result.titleGap.top,
    marginBottom: theme.layout.result.titleGap.bottom,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.layout.result.chipGap,
    marginBottom: theme.spacing.sm,
  },
  chip: {
    paddingVertical: theme.layout.result.chipPadding.vertical,
    paddingHorizontal: theme.layout.result.chipPadding.horizontal,
    borderRadius: theme.radius.pill,
    borderWidth: theme.glass.borderWidth,
    borderColor: theme.colors.chipBorder,
    backgroundColor: theme.colors.chip,
  },
  chipText: {
    ...theme.typography.resultChip,
    color: theme.colors.texto1,
  },
  why: {
    ...theme.typography.resultWhy,
    color: theme.colors.texto2,
  },
  whyBold: {
    ...theme.typography.resultWhyBold,
    color: theme.colors.texto1,
  },
  watch: {
    minWidth: theme.layout.touchTarget,
    minHeight: theme.layout.touchTarget,
    marginTop: theme.layout.result.watchGap,
    padding: theme.layout.result.watchPadding,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: [
      {
        offsetX: 0,
        offsetY: theme.layout.result.watchShadow.offsetY,
        blurRadius: theme.layout.result.watchShadow.blur,
        color: theme.colors.watchShadow,
      },
      { inset: true, offsetX: 0, offsetY: theme.glass.borderWidth, color: theme.colors.watchHighlight },
    ],
  },
  watchText: {
    ...theme.typography.resultWatch,
    color: theme.colors.white,
  },
  attribution: {
    ...theme.typography.attribution,
    color: theme.colors.texto3,
    marginTop: theme.layout.result.attributionGap,
  },
}))
