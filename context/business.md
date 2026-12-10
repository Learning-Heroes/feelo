# Business context

What Feelo is for. Short on purpose: the full product docs live in Notion
(see the Notion map in `AGENTS.md`). Update this file when the product
changes, not when the code does.

- **Problem:** people don't know what to watch; "what genre?" is the wrong question.
- **Idea:** recommend movies and series from the user's mood, not from a genre or a title.
- **Two flows:** Discover (swipe clips to build a taste profile) and Suggest
  (mood grid → intent → format + time → one hero suggestion plus alternatives).
- **Rule that shapes everything:** genre is never asked; it emerges from the
  algorithm. The recommender is deterministic (see `decisions/0001-*`).
- **Platforms:** native iOS and Android only. No web.
- **Owner:** Iskren (Product Owner). Scope or UX doubts go to them.

## Glossary

| Term | Meaning |
|---|---|
| Mood | A point on a 2D grid: `valence` (unpleasant ↔ pleasant) × `arousal` (calm ↔ activated), each in [-1, 1] |
| Intent | What the user wants the content to do: `repair` (lift me up), `congruent` (keep me company), `explore` (surprise me) |
| Reaction | Swipe on a clip: ↑ `loved` · → `liked` · ← `disliked` · ↓ `not_seen` |
| Vibe | One of 8 in-house genres, mapped from TMDB; never shown as a question |
| Hero | The single top suggestion; the rest are alternatives |
| Affective signature | `valence`/`arousal` stored on each title, used to match it to a mood |

## Out of scope

- Subscriptions are owned by RevenueCat, not stored on `User`.
- Clips are YouTube embeds only; never self-hosted.
- TMDB is only called server-side.
