import { useMemo } from 'react'
import { ThemeProvider, CssBaseline } from '@mui/material'
import { useAppSelector } from './store'
import { createAppTheme } from './theme'
import { Page } from './components/Page'

export function App() {
  const mode = useAppSelector((s) => s.theme.mode)
  const theme = useMemo(() => createAppTheme(mode), [mode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Page />
    </ThemeProvider>
  )
}
