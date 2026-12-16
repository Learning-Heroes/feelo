# Changelog

Every change that reaches a pull request adds one line here, in the user's
words. The worker writes it, the reviewer checks it. Format: Keep a Changelog.

## Unreleased

### Added
- Discover: a deck of clips you swipe in four directions (up loved, right liked, left disliked, down not seen), with a coloured label while you drag, a toast confirming your reaction and a counter; the deck is endless for now (mock data).
- Suggest step 1: drag a face bubble across a mood grid (mood × energy) to say how you feel; it changes colour and expression, a pill names the mood, and "Este es mi mood" moves on to step 2.
- Several tasks can now run at the same time: each one gets its own worktree, branch and terminal pane with a coordinator, the number in flight is capped, and two tasks that plan to change the same file are caught before the work starts.
- Ambient light behind the whole app: two soft glows drift slowly and take the colour of your mood as you move the bubble in Suggest, keep it across tabs, and go back to violet when you start over (they stop drifting with Reduce Motion).
- Suggest steps 2 and 3: pick what you want the content to do for you (lift me up, keep me company, surprise me) from three cards while the ambient light travels to the colour of the mood you are aiming for, then choose between a movie and a series in a two-card duel; one tap, one choice.
