import { useMemo, useReducer } from 'react'

// Contract shared with the step and result tasks: do not change it without updating them.
export type Intent = 'repair' | 'congruent' | 'explore'
export type Format = 'movie' | 'series'
/** Minutes; 'unlimited' = 3 h or more. */
export type TimeLimit = number | 'unlimited'

export interface Mood {
  v: number
  a: number
}

export type SuggestStep = 0 | 1 | 2 | 3 | 4

export interface SuggestFlowState {
  step: SuggestStep
  mood: Mood
  intent: Intent | null
  format: Format | null
  time: TimeLimit | null
}

export interface SuggestFlowActions {
  confirmMood: (mood: Mood) => void
  chooseIntent: (intent: Intent) => void
  chooseFormat: (format: Format) => void
  confirmTime: (time: TimeLimit) => void
  redoMood: () => void
  restart: () => void
}

export interface SuggestFlow extends SuggestFlowActions {
  state: SuggestFlowState
}

type Action =
  | { type: 'confirmMood'; mood: Mood }
  | { type: 'chooseIntent'; intent: Intent }
  | { type: 'chooseFormat'; format: Format }
  | { type: 'confirmTime'; time: TimeLimit }
  | { type: 'redoMood' }
  | { type: 'restart' }

const INITIAL_STATE: SuggestFlowState = { step: 0, mood: { v: 0, a: 0 }, intent: null, format: null, time: null }

// Each action only applies on its own step; anywhere else it is a no-op. restart applies on any step.
function reducer(state: SuggestFlowState, action: Action): SuggestFlowState {
  switch (action.type) {
    case 'confirmMood':
      return state.step === 0 ? { ...state, step: 1, mood: action.mood } : state
    case 'chooseIntent':
      return state.step === 1 ? { ...state, step: 2, intent: action.intent } : state
    case 'chooseFormat':
      return state.step === 2 ? { ...state, step: 3, format: action.format } : state
    case 'confirmTime':
      return state.step === 3 ? { ...state, step: 4, time: action.time } : state
    case 'redoMood':
      return state.step === 4 ? { ...state, step: 0 } : state
    case 'restart':
      return INITIAL_STATE
  }
}

/** Local state of the Suggest flow: the current step and the answers given so far. */
export function useSuggestFlow(): SuggestFlow {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)

  const actions = useMemo<SuggestFlowActions>(
    () => ({
      confirmMood: (mood) => dispatch({ type: 'confirmMood', mood }),
      chooseIntent: (intent) => dispatch({ type: 'chooseIntent', intent }),
      chooseFormat: (format) => dispatch({ type: 'chooseFormat', format }),
      confirmTime: (time) => dispatch({ type: 'confirmTime', time }),
      redoMood: () => dispatch({ type: 'redoMood' }),
      restart: () => dispatch({ type: 'restart' }),
    }),
    [],
  )

  return { state, ...actions }
}
