import { Box, Container, Link, Typography } from '@mui/material'
import { Wordmark } from '@/components/ui/Wordmark'
import { brand, footer } from '@/data/content'

export function Footer() {
  return (
    <Box
      component="footer"
      sx={(t) => ({
        borderTop: `1px solid ${t.palette.instrument.line}`,
        background: t.palette.instrument.bgSunken,
        mt: { xs: 8, md: 12 },
        py: { xs: 5, md: 7 },
      })}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1.6fr repeat(3, 1fr)' },
            gap: { xs: 4, md: 6 },
          }}
        >
          <Box>
            <Wordmark size={18} />
            <Typography
              variant="body2"
              sx={(t) => ({ color: t.palette.instrument.textTertiary, mt: 2, maxWidth: 280, fontSize: '0.8125rem' })}
            >
              {brand.tagline}.
            </Typography>
          </Box>

          <Box>
            <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mb: 2 })}>
              Address
            </Typography>
            {/* The live site ships "1234 Progress Lane, HealthTech City,
                Mediland Virtualville, V1R 7U9 HealthTechlandia" here. */}
            <Typography variant="body2" sx={(t) => ({ color: t.palette.instrument.textSecondary, fontSize: '0.8125rem', lineHeight: 1.7 })}>
              {brand.address}
            </Typography>
          </Box>

          {footer.columns.map((col) => (
            <Box key={col.title}>
              <Typography variant="label" sx={(t) => ({ color: t.palette.instrument.textTertiary, display: 'block', mb: 2 })}>
                {col.title}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                {col.items.map((item) => (
                  <Link key={item} href="#top">
                    <Typography variant="body2" sx={{ fontSize: '0.8125rem' }}>
                      {item}
                    </Typography>
                  </Link>
                ))}
              </Box>
            </Box>
          ))}
        </Box>

        <Box
          sx={(t) => ({
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
            mt: { xs: 5, md: 7 },
            pt: 3,
            borderTop: `1px solid ${t.palette.instrument.lineFaint}`,
          })}
        >
          {/* Live site: "© 2023 AIKalpa. All right reserved." Wrong company,
              wrong year, and "right" should be "rights". */}
          <Typography variant="mono" sx={(t) => ({ color: t.palette.instrument.textTertiary, fontSize: '0.6875rem' })}>
            {footer.legal}
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            {['Privacy policy', 'Terms of service'].map((l) => (
              <Link key={l} href="#top">
                <Typography variant="mono" sx={{ fontSize: '0.6875rem' }}>
                  {l}
                </Typography>
              </Link>
            ))}
          </Box>
        </Box>
      </Container>
    </Box>
  )
}
