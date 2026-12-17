# Spec — Discover cards opaque

- Task: none (bug fix requested directly by Antoni Carol, frontend owner, 2026-12-17; no Notion task, no OpenSpec change)
- Branch: `fix/discover-cards-opaque`
- Estimate: 5 SP (files 3-5: 2, layers: 0, schema: 0, could break app/AGENTS.md:44 glass rule / :43 no magic values: 1, unknowns: 2)
- Status: approved
- Approved-by: antonicarol, 2026-12-17, /approve-spec
- Revision: 2026-12-17, after Antoni's comment: avoid the file overlap with `specs/suggest-intent-format-steps.md` (branch `feat/suggest-intent-format-steps`), which edits `src/theme/tokens.ts`. The previous approval is void; Toni approves again.
- Validation owner: Toni (Frontend Owner)

## Context
- In Discover (swiper) the stacked cards are translucent: the text of the cards behind (title, chips, description, duration) shows through the top card. Screenshot: top card "Código rojo" overlapped by text of the card behind "Pequeños milagros" / "Título de ejemplo".
- The card root fills with `theme.colors.surface` (`src/features/discover/ClipCard.tsx:69`), and `colors.surface = 'rgba(255,255,255,.07)'` (`src/theme/tokens.ts:9`): a 7 % white fill, so anything behind shows.
- All stacked cards share the same absolute position: `SwipeableClipCard` wraps `ClipCard` in an `Animated.View` with `absoluteFill` and no background (`src/features/discover/SwipeableClipCard.tsx:160-167`, `173-178`). `SwipeDeck` renders every deck card (`src/features/discover/SwipeDeck.tsx:32-43`).
- `deck.slots` opacities are 1, 0.8, 0.55… (`src/theme/tokens.ts:331-335`). Slot 0 is opacity 1, so the top card's see-through comes only from the 0.07 fill.
- `ClipCard` does not use `GlassSurface` (imports only `View`/`Text`, `ClipCard.tsx:1`). `GlassSurface` has three branches (Reduce Transparency solid, iOS 26 `GlassView`, `BlurView` fallback) at `src/components/GlassSurface.tsx:22-50`; variants live in `glass` (`src/theme/tokens.ts:224`).
- The comment `src/theme/tokens.ts:8` ("solid surface until GlassSurface exists") is stale; `GlassSurface` exists.
- Existing tests: `src/features/discover/ClipCard.test.tsx` (title truncation, platform chips), `SwipeDeck.test.tsx`, `DiscoverScreen.test.tsx`; none asserts background or opacity.
- `src/components/noHardcodedValues.test.ts:12-31` scans a fixed file list; from `src/features/discover` only `DiscoverScreen.tsx` is listed, `ClipCard.tsx` is not.

## Scope
**In:**
- Use an existing opaque theme value, `theme.glass.panel.solid` (= `colors.noche`, `#0A0A10`; `src/theme/tokens.ts:235,238`), as the card fill in `ClipCard`, so the content of cards behind is not visible through a card. No new token, no edit to `src/theme/tokens.ts`.
- One test for the new behaviour.

**Out:**
- `GlassSurface` itself: no new variant, no change to its three branches (app/AGENTS.md:44).
- `SwipeableClipCard`, `SwipeDeck`, `deck.slots` opacities, animations.
- Chip, track and scrim translucent fills (`tokens.ts:13-15`): they sit on top of the now-opaque card; not changed.
- Other screens that use `colors.surface` (the token keeps its value).
- `src/theme/tokens.ts` in any form (a new token, and the stale comment at `tokens.ts:8`): the file is planned by `specs/suggest-intent-format-steps.md`, so touching it would overlap. The stale comment stays for a later task.
- `src/theme/unistyles.ts` and the other files planned by `specs/suggest-intent-format-steps.md` (`src/features/suggest/*`, `jest/reanimatedMock.tsx`, `src/components/noHardcodedValues.test.ts`).
- Any other bug found on the way (becomes a new task).
- No schema, Edge Function, hook, dependency, generated files (`api/`, `postman/`, `database.types.ts`).

## Task data (copied literally)
Task text, as given:

> Bug fix (no Notion task; requested directly by Antoni Carol, frontend owner, 2026-12-17). Quick fix, keep tests light.
> Problem: in Discover (swiper), the stacked cards are translucent and the content of the cards behind (title, chips, description, duration) shows through the top card (screenshot: top card "Código rojo" overlapped by text of the card behind "Pequeños milagros" / "Título de ejemplo").
> Acceptance criteria: the content of the cards behind must not be visible through a card.
> Test case: cards render correctly and do not show the content behind them.
> Decision: keep using GlassSurface, but give the cards an opaque layer (opaque background) so the content behind does not show through.
> Scope: one branch, one PR, Discover card stack only.

Types, signatures, tables, user-visible texts: none defined by the task. The test case has no concrete inputs or outputs beyond the sentence above.

## Planned changes
```
src/features/discover/ClipCard.tsx         # card style: backgroundColor theme.colors.surface -> theme.glass.panel.solid (line 69)
src/features/discover/ClipCard.test.tsx    # add test la_tarjeta_tiene_fondo_opaco (written first, must fail)
```
2 files. `src/theme/tokens.ts` and `src/theme/unistyles.ts` are NOT touched (`glass` is already in the Unistyles theme, `unistyles.ts:9,29`). Nothing generated. No `jest/` mock planned: if the test cannot read the resolved style (see Risks), stop and ask rather than touching mocks.

## Acceptance criteria

| # | Criterion | Test (written first, must fail) |
|---|---|---|
| 1 | The content of the cards behind must not be visible through a card | `ClipCard.test.tsx` `la_tarjeta_tiene_fondo_opaco`: render `<ClipCard clip={discoverDeck[0]} />`; `screen.getByTestId('clip-card')` has `backgroundColor` equal to `glass.panel.solid` (imported from `@/theme/tokens`), and that value matches `/^#[0-9a-fA-F]{6}$/` (no alpha). Fails today: the fill is `rgba(255,255,255,.07)`. |
| 2 | Cards render correctly (and do not show the content behind them) | Existing `ClipCard.test.tsx`, `SwipeDeck.test.tsx`, `DiscoverScreen.test.tsx` stay green; plus manual check on a dev build: in Discover, no text of the card behind shows through the top card (also with Reduce Transparency on). |

## Risks
- **Assumption (revision): no new token; the fill is the existing `theme.glass.panel.solid`.** Why: `src/theme/tokens.ts` is planned by `specs/suggest-intent-format-steps.md` (overlap reported by `scripts/check-overlap.sh`), `src/theme/unistyles.ts` just spreads the token groups (no colours live there), and `glass.panel.solid` is already the opaque value `GlassSurface` uses for the Niebla panel under Reduce Transparency (`src/components/GlassSurface.tsx:22-50`, `tokens.ts:235-238`). No magic value (app/AGENTS.md:43) and no bypass of glass (:44). Trade-off: the card is `#0A0A10` (same as the screen background, `colors.noche`) instead of the lighter `#1B1B21` proposed earlier (`colors.surface` over `colors.noche`), so the card is told apart from the background only by its border (`surfaceBorder`). If Toni wants the lighter tone, he must decide: (a) add `colors.cardSurface` in `tokens.ts` in a follow-up PR once `feat/suggest-intent-format-steps` is merged, or (b) accept the overlap and merge order. Not decided here.
- **Assumption: the opaque layer is applied to the `ClipCard` root, not as a `GlassSurface` variant.** Why: `ClipCard` does not use `GlassSurface` today and the iOS 26 `GlassView` branch is translucent by nature, so it could not guarantee opacity. "Keep using GlassSurface" is read as "do not remove or alter GlassSurface". Toni may change this (e.g. wrap the card in `GlassSurface` with an opaque `solid`-style variant); that would add a `glass` variant and may touch `GlassSurface.test.tsx` and `noHardcodedValues.test.ts:14`, not checked.
- **Open unknown (product/design, Toni): exact colour.** Not defined anywhere. Default in this revision: `#0A0A10` via `glass.panel.solid` (see the first Assumption). A lighter card (`#1B1B21`, `colors.surface` over `colors.noche`) needs a new value in `tokens.ts` and cannot be done without it or a hardcoded value; that is Toni's decision, not improvised here.
- The stale comment at `tokens.ts:8` is left as is (out of scope in this revision, same overlap reason).
- **Open unknown: reading the resolved style in Jest.** Whether the Unistyles mock exposes `backgroundColor` on `clip-card` via `toHaveStyle` was not verified. If it does not, the worker stops and asks (no new mock without a spec update); fallback is a pure token test (`cardSurface` is opaque) in the same file.
- Possible visual change: the opaque fill hides the ambient light behind the card (`AmbientLight`); not verified how it looks. Check on device; Toni decides.
- Rules: app/AGENTS.md:43-44; `.agents/skills/glass-component/SKILL.md:12-16`; AGENTS.md Code rules 2 (tests first, red then green) and 7 (don't improvise). Workflow steps 1-2 (Notion task, OpenSpec change) do not exist for this direct request; this legacy spec stands in, Toni validates.
- Out list was not given by the task; the Out items above are assumed (Scope bullet "Discover card stack only").
