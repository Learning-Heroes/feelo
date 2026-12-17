# Changelog

Every change that reaches a pull request adds one line here, in the user's
words. The worker writes it, the reviewer checks it. Format: Keep a Changelog.

## Unreleased

### Added
- Suggest result: after the 4 taps you get your match on a card (poster, "Top match", % match, chips and why it fits your mood) with a "Ver en {plataforma}" button that briefly reads "Abriendo…", up to 5 alternatives you can tap to swap in, and "Cambiar mood" / "Empezar de nuevo"; the ranking is a mock until the real algorithm arrives.
- Profile tab: your avatar and name, Valorados / Me encantó / Por ver counters, your platforms as switches you can turn on and off (Netflix, Prime and Disney+ on to start), a "Visto recientemente" list, the Feelo Pro plan card and five settings rows; all with mock data for now, and the settings rows (including "Cerrar sesión") don't do anything yet.
- Suggest step 4: say how much time you have with a slider from 15 min to "3 h o más" (starts at 1 h 30 min, moves in 5-minute steps, by dragging, tapping the track or with VoiceOver up/down); "Buscar mi match" saves it and moves on, and the slider remembers your last choice when you redo your mood.
- Login and Register have a "Continuar con Google" button: you sign in with your Google account in the browser and come back to the app signed in; Google accounts get a username automatically.
- Discover: a deck of clips you swipe in four directions (up loved, right liked, left disliked, down not seen), with a coloured label while you drag, a toast confirming your reaction and a counter; the deck is endless for now (mock data).
- Suggest steps 2 and 3: pick what you want ("Súbeme el ánimo", "Acompáñame" or "Sorpréndeme") and the ambient light travels slowly to the colour of the mood you are heading for, then choose Película or Serie on two big cards; one tap counts, and with Reduce Motion the cards just fade in.
- Suggest step 1: drag a face bubble across a mood grid (mood × energy) to say how you feel; it changes colour and expression, a pill names the mood, and "Este es mi mood" moves on to step 2.
- Several tasks can now run at the same time: each one gets its own worktree, branch and terminal pane with a coordinator, the number in flight is capped, and two tasks that plan to change the same file are caught before the work starts.
- Ambient light behind the whole app: two soft glows drift slowly and take the colour of your mood as you move the bubble in Suggest, keep it across tabs, and go back to violet when you start over (they stop drifting with Reduce Motion).

### Changed
- Discover: the clip's top pills now match the design: "● CLIP" with a lavender dot at the top left and "▶ 1:42" at the top right, both dark and translucent with a thin border.

### Fixed
- Discover: the stacked cards are now opaque, so the text of the cards behind no longer shows through the top card.
