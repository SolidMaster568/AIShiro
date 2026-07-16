import { Box } from '@mui/material'
import { Nav } from './layout/Nav'
import { Footer } from './layout/Footer'
import { Masthead } from './sections/Masthead'
import { Problem } from './sections/Problem'
import { Flow } from './sections/Flow'
import { Functions } from './sections/Functions'
import { Viewer } from './sections/Viewer'
import { Company } from './sections/Company'
import { Contact } from './sections/Contact'

export function Page() {
  return (
    <>
      <Nav />
      <Box component="main">
        <Masthead />
        <Problem />
        <Flow />
        <Functions />
        <Viewer />
        <Company />
        <Contact />
      </Box>
      <Footer />
    </>
  )
}
