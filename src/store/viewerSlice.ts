import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export type Eye = 'OD' | 'OS'
export type AnalysisMode = 'raw' | 'analyzed'

export interface ViewerState {
  /** Raw shows what the camera saw. Analysed shows what the model added. */
  analysis: AnalysisMode
  eye: Eye
  /** Normalised 0..1 vertical position of the B-scan line across the fundus. */
  scanY: number
  /** Finding the user has pinned by clicking. */
  activeFinding: string | null
  /** Finding under the cursor. Kept separate from active so hover never destroys a pin. */
  hoveredFinding: string | null
  /** Auto-sweep of the scan line, used as an idle attract loop. */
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
