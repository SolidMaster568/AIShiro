import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Mode } from '@/theme/tokens'

const STORAGE_KEY = 'aishiro.mode'

function initialMode(): Mode {
  if (typeof window === 'undefined') return 'dark'
  const stored = window.localStorage.getItem(STORAGE_KEY)
  if (stored === 'dark' || stored === 'light') return stored
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

interface ThemeState {
  mode: Mode
}

const themeSlice = createSlice({
  name: 'theme',
  initialState: (): ThemeState => ({ mode: initialMode() }),
  reducers: {
    setMode(state, action: PayloadAction<Mode>) {
      state.mode = action.payload
      window.localStorage.setItem(STORAGE_KEY, action.payload)
    },
    toggleMode(state) {
      state.mode = state.mode === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(STORAGE_KEY, state.mode)
    },
  },
})

export const { setMode, toggleMode } = themeSlice.actions
export default themeSlice.reducer
