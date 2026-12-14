# Design context

What the app should look and feel like. Short on purpose: Notion owns the
design (see the Notion map in `AGENTS.md`); this file points at it and keeps
only what an agent needs while coding. If it disagrees with Notion, Notion wins.

## Where the design lives

| What | Where | Status |
|---|---|---|
| Brand book v0.2: logo, color, type, mood faces, icons, voice, motion, components, a11y | [Brand book](https://app.notion.com/p/3c6bd3bd193b8070be4bc17609c8fd55) | Done, verified. **Wins over the prototype.** |
| Prototype: flows, interactions, data-flow, mock data | [Prototipo](https://app.notion.com/p/3c6bd3bd193b80f09061f4b8536e3cdf) · copy in [`design/feelo-app.html`](design/feelo-app.html) | Done, verified |
| UX flows (inline database) | [UX Flows](https://app.notion.com/p/3c6bd3bd193b809284b7ddce7d4158ed) | In progress, not summarised here |

`design/feelo-app.html` is a self-contained, mobile-first HTML with mock data and no
backend. It is a **visual and flow reference, not code to port**: open it in a
browser to see a screen before building it. The Prototipo page text still
describes an older green palette; the HTML and the Brand book use the violet one below.

## Three views, shared state

**Descubre** (clip swiper) · **Sugerir** (4-step flow: mood → intent → format → time, then
"Tu match" hero plus alternatives) · **Perfil** (stats, "Mis plataformas", history, plan, settings).
Swipes feed the taste profile and Perfil; "Mis plataformas" filters Sugerir; choosing an
alternative over the hero is the passive `SuggestionItem.was_chosen` signal.

## Language (user-facing)

Never "swiper" or "feed": **Descubre / Sugerir / Tu match / Mis plataformas**. Intents, always the
three together and in this order: **Súbeme el ánimo · Acompáñame · Sorpréndeme**.
Reactions: **Me encantó · Me gustó · No me gustó · No la he visto**. The check-in asks
"¿Cómo estás ahora mismo?" — it never diagnoses. Each suggestion says why (mood + intent + title).
Spanish from Spain and US English; "mood" is an invariable brand term. No visible text
hardcoded in components: everything through i18n (`app/AGENTS.md`).

## Tokens to start from

| Token | Value |
|---|---|
| Background (Noche) | `#0A0A10`, dark-first |
| Primary (Violeta) | `#8B7CF6`; vivid gradient `#B9AFFF → #6C5CE0` for CTAs and active states |
| Text 1 / 2 / 3 | `#F2F1F7` · `rgba(242,241,247,.62)` · `rgba(242,241,247,.34)` |
| Glass (Niebla) | `rgba(255,255,255,.07)`, blur 24 + saturate 160%, hairline `rgba(255,255,255,.13)` — only through `<GlassSurface>` |
| Mood anchors | Euforia `#FFAF5F` (V+ A+) · En paz `#7DDCC8` (V+ A−) · Tensión `#E8506E` (V− A+) · Bajón `#4E5DA8` (V− A−); centre = Violeta |
| Font | Sora 400 / 600 / 800 (`@expo-google-fonts/sora`); nothing in sustained uppercase |
| Motion | spring `cubic-bezier(.3,1.25,.4,1)` 450–550 ms; tap scale .96; ambient colour 1.2 s; reduced motion = 200 ms fades |

Any point of the mood grid gets its colour by bilinear HSL interpolation between the four
anchors (`moodHSL(v, a)` in the Brand book and in the HTML). Tokens go into `src/theme/`; a
missing one is added there, never hardcoded.

## Mock data (17 titles)

`const CATALOG` in `design/feelo-app.html` (around line 333) has the 17 titles the prototype uses:
`t` title, `type` (`serie`/`peli`), `genre` (one of 8: Feelgood, Comedia, Drama, Thriller, Acción,
Relax, Romance, Intenso), `dur`, `clip` length, `year`, `v` valence and `a` arousal in [-1, 1],
`plats` (`netflix`, `prime`, `disney`, `hbo`, `apple`) and a short `desc`. A task that needs mock
content copies the values it needs into its spec; the worker reads the spec, not Notion.

## Accessibility and third parties

Mood = face + word + colour, never colour alone. Swipes and drags have button equivalents. Text
scales to 135%. TMDB and JustWatch need the attributions listed in the Brand book §13; platform
logos stay unaltered; the YouTube player keeps its controls and no overlays.
