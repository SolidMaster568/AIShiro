import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Eye = 'OD' | 'OS'
export type AnalysisMode = 'raw' | 'analyzed'

export interface ViewerState {
  analysis: AnalysisMode
  eye: Eye
  scanY: number
  activeFinding: string | null
  hoveredFinding: string | null
  sweeping: boolean
}

const initialState: ViewerState = {
  analysis: 'analyzed',
  eye: 'OD',
  scanY: 0.5,
  activeFinding: null,
  hoveredFinding: null,
  sweeping: true,
}

const viewerSlice = createSlice({
  name: 'viewer',
  initialState,
  reducers: {
    setAnalysis(state, action: PayloadAction<AnalysisMode>) {
      state.analysis = action.payload
    },
    toggleAnalysis(state) {
      state.analysis = state.analysis === 'raw' ? 'analyzed' : 'raw'
    },
    setEye(state, action: PayloadAction<Eye>) {
      state.eye = action.payload
      state.activeFinding = null
    },
    setScanY(state, action: PayloadAction<number>) {
      state.scanY = Math.min(1, Math.max(0, action.payload))
    },
    /** Any deliberate scan interaction cancels the attract sweep for good. */
    scrubScanY(state, action: PayloadAction<number>) {
      state.scanY = Math.min(1, Math.max(0, action.payload))
      state.sweeping = false
    },
    setActiveFinding(state, action: PayloadAction<string | null>) {
      state.activeFinding = state.activeFinding === action.payload ? null : action.payload
      state.sweeping = false
    },
    setHoveredFinding(state, action: PayloadAction<string | null>) {
      state.hoveredFinding = action.payload
    },
    setSweeping(state, action: PayloadAction<boolean>) {
      state.sweeping = action.payload
    },
  },
})

export const {
  setAnalysis,
  toggleAnalysis,
  setEye,
  setScanY,
  scrubScanY,
  setActiveFinding,
  setHoveredFinding,
  setSweeping,
} = viewerSlice.actions
export default viewerSlice.reducer
