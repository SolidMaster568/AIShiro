import { Box } from '@mui/material'
import { Nav } from './layout/Nav'
import { Footer } from './layout/Footer'
import { Hero } from './sections/Hero'
import { Problem } from './sections/Problem'
import { Flow } from './sections/Flow'
import { Functions } from './sections/Functions'
import { ViewerSection } from './sections/ViewerSection'
import { Company } from './sections/Company'
import { Contact } from './sections/Contact'

/**
 * Order matters: the problem, then what the product does about it, then the
 * deep dive. Functions comes before the viewer so the viewer reads as one
 * function shown in full rather than as the only thing there is.
 */
export function Page() {
  return (
    <>
      <Nav />
      <Box component="main">
        <Hero />
        <Problem />
        <Flow />
        <Functions />
        <ViewerSection />
        <Company />
        <Contact />
      </Box>
      <Footer />
    </>
  )
}
