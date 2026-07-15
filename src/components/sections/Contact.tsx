import { useState, type FormEvent } from 'react'
import { Box, Button, TextField, Typography } from '@mui/material'
import { Section } from '@/components/ui/Section'
import { contact } from '@/data/content'

type Status = 'idle' | 'error' | 'sent'

/**
 * Contact form.
 *
 * The live site posts these to Firestore and reads them back in a PIN-gated
 * admin panel. This build has no backend, so the form validates and confirms
 * locally — and says so, quietly, rather than implying a message was delivered
 * that nobody will ever receive.
 */
export function Contact() {
  const [values, setValues] = useState({ name: '', email: '', country: '', message: '' })
  const [status, setStatus] = useState<Status>('idle')

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }))
    if (status === 'error') setStatus('idle')
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const complete = values.name.trim() && values.email.trim() && values.country.trim()
    setStatus(complete ? 'sent' : 'error')
  }

  return (
    <Section id="contact" eyebrow={contact.eyebrow} headline={contact.headline} lede={contact.lede} maxWidth="md">
      <Box
        component="form"
        onSubmit={onSubmit}
        noValidate
        sx={(t) => ({
          border: `1px solid ${t.palette.instrument.line}`,
          background: t.palette.instrument.bgRaised,
          p: { xs: 2.5, md: 4 },
        })}
      >
        {status === 'sent' ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Box
              sx={(t) => ({
                width: 34,
                height: 34,
                mx: 'auto',
                mb: 3,
                display: 'grid',
                placeItems: 'center',
                border: `1px solid ${t.palette.instrument.ok}`,
                color: t.palette.instrument.ok,
              })}
            >
              <Box component="svg" viewBox="0 0 16 16" sx={{ width: 14, height: 14 }} aria-hidden="true">
                <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </Box>
            </Box>
            <Typography variant="body1" sx={(t) => ({ color: t.palette.instrument.text })}>
              {contact.success}
            </Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2.5 }}>
              <TextField label="Name" value={values.name} onChange={set('name')} fullWidth />
              <TextField label="Email" type="email" value={values.email} onChange={set('email')} fullWidth />
              <TextField
                label="Country"
                value={values.country}
                onChange={set('country')}
                fullWidth
                sx={{ gridColumn: { sm: '1 / -1' } }}
              />
              <TextField
                label="Message"
                value={values.message}
                onChange={set('message')}
                fullWidth
                multiline
                minRows={3}
                placeholder={contact.fields.message}
                sx={{ gridColumn: { sm: '1 / -1' } }}
              />
            </Box>

            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                mt: 3,
                flexWrap: 'wrap',
              }}
            >
              <Typography
                variant="mono"
                sx={(t) => ({
                  color: status === 'error' ? t.palette.instrument.alert : t.palette.instrument.textTertiary,
                  fontSize: '0.6875rem',
                })}
              >
                {status === 'error' ? contact.error : 'Prototype — submissions are not transmitted'}
              </Typography>
              <Button type="submit" variant="contained">
                {contact.submit}
              </Button>
            </Box>
          </>
        )}
      </Box>
    </Section>
  )
}
