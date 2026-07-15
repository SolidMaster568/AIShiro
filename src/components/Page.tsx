import { Box } from '@mui/material'
import { Nav } from './layout/Nav'
import { Footer } from './layout/Footer'
import { Hero } from './sections/Hero'
import { Problem } from './sections/Problem'
import { Flow } from './sections/Flow'
import { ViewerSection } from './sections/ViewerSection'
import { Platform } from './sections/Platform'
import { Company } from './sections/Company'
import { Contact } from './sections/Contact'

export function Page() {
  return (
    <>
      <Nav />
      <Box component="main">
        <Hero />
        <Problem />
        <Flow />
        <ViewerSection />
        <Platform />
        <Company />
        <Contact />
      </Box>
      <Footer />
    </>
  )
}
