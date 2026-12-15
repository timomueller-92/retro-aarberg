// Studio-Tool «Anmeldungen»: liest die Anmeldungen von der PHP-API auf Hostpoint (nicht aus Sanity, Datenschutz).
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Box, Button, Card, Flex, Grid, Heading, Inline, Label, Spinner, Stack, Text, TextInput, Badge, Container } from '@sanity/ui'
import { UsersIcon } from '@sanity/icons/Users'
import type { Tool } from 'sanity'

const API = (process.env.SANITY_STUDIO_API_URL || 'https://retroaarberg.ch/api').replace(/\/$/, '')
const TOKEN_KEY = 'retro-anmeldungen-zugangscode'
const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']

interface Reg { id: number; event_slug: string; event_title: string; event_date: string; event_time: string; name: string; email: string; phone: string; persons: number; note: string; source: string; created_at: string }
interface EvIndex { [slug: string]: { title: string; capacity: number | null; dates: Record<string, string> } }
interface Slot { key: string; slug: string; title: string; date: string; time: string; capacity: number | null; list: Reg[] }

const fmt = (iso: string) => { const d = new Date(iso + 'T12:00:00'); return `${WD[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}` }
const addDays = (iso: string, n: number) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d }
const todayIso = () => new Date().toISOString().slice(0, 10)

function AnmeldungenTool() {
  const [token, setToken] = useState(() => { try { return localStorage.getItem(TOKEN_KEY) || '' } catch { return '' } })
  const [tokenInput, setTokenInput] = useState('')
  const [data, setData] = useState<{ keepDays: number; events: EvIndex; registrations: Reg[] } | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<'upcoming' | 'past'>('upcoming')
  const [sel, setSel] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [manual, setManual] = useState({ name: '', persons: '1', contact: '', note: '' })

  const call = useCallback(async (method: string, path = '', body?: unknown) => {
    const res = await fetch(`${API}/anmeldungen.php${path}`, { method, headers: { 'X-Retro-Token': token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
    const out = await res.json().catch(() => ({}))
    if (!res.ok || !out.ok) throw Object.assign(new Error(out.error || `Fehler ${res.status}`), { status: res.status })
    return out
  }, [token])

  const load = useCallback(async () => {
    if (!token) return
    setLoading(true); setError('')
    try { setData(await call('GET')) } catch (e: any) {
      setError(e.status === 401 ? 'Der Zugangscode stimmt nicht.' : `Die Anmeldungen konnten nicht geladen werden (${e.message}).`)
      if (e.status === 401) { setToken(''); try { localStorage.removeItem(TOKEN_KEY) } catch {} }
    } finally { setLoading(false) }
  }, [token, call])
  useEffect(() => { load() }, [load])

  const slots = useMemo<Slot[]>(() => {
    if (!data) return []
    const map = new Map<string, Slot>(), today = todayIso(), limit = addDays(today, 35).toISOString().slice(0, 10)
    for (const [slug, ev] of Object.entries(data.events)) for (const [date, time] of Object.entries(ev.dates))
      if (date >= today && date <= limit) map.set(`${slug}|${date}`, { key: `${slug}|${date}`, slug, title: ev.title, date, time, capacity: ev.capacity, list: [] })
    for (const r of data.registrations) {
      const key = `${r.event_slug}|${r.event_date}`
      if (!map.has(key)) map.set(key, { key, slug: r.event_slug, title: r.event_title, date: r.event_date, time: r.event_time, capacity: data.events[r.event_slug]?.capacity ?? null, list: [] })
      map.get(key)!.list.push(r)
    }
    return [...map.values()].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  }, [data])
  const shown = slots.filter((s) => (filter === 'past' ? s.date < todayIso() : s.date >= todayIso()))
  const current = slots.find((s) => s.key === sel) || shown.find((s) => s.list.length) || shown[0]
  const persons = (l: Reg[]) => l.reduce((n, r) => n + Number(r.persons), 0)

  if (!token) {
    return (
      <Container width={1} padding={5}><Card padding={5} radius={3} shadow={1}><Stack gap={4}>
        <Heading size={2}>Anmeldungen</Heading>
        <Text muted>Die Anmeldungen liegen aus Datenschutzgründen nicht in Sanity, sondern auf dem Webserver in der Schweiz. Gib einmal den Zugangscode ein, den du von Timo bekommen hast. Er bleibt in diesem Browser gespeichert.</Text>
        {error && <Card tone="critical" padding={3} radius={2}><Text size={1}>{error}</Text></Card>}
        <TextInput type="password" placeholder="Zugangscode" value={tokenInput} onChange={(e) => setTokenInput(e.currentTarget.value)} />
        <Button text="Anmelden" tone="primary" disabled={tokenInput.length < 32} onClick={() => { try { localStorage.setItem(TOKEN_KEY, tokenInput) } catch {} setToken(tokenInput) }} />
      </Stack></Card></Container>
    )
  }

  const copy = async (text: string, ok: string) => { try { await navigator.clipboard.writeText(text); setMsg(ok) } catch { setMsg('Kopieren ging nicht.') } }

  return (
    <Flex style={{ height: '100%' }}>
      <Card borderRight style={{ width: 320, overflow: 'auto' }}>
        <Stack padding={3} gap={3}>
          <Flex align="center" justify="space-between"><Heading size={1}>Anmeldungen</Heading>{loading && <Spinner muted />}</Flex>
          <Inline gap={2}>
            <Button mode={filter === 'upcoming' ? 'default' : 'ghost'} text="Kommende" onClick={() => { setFilter('upcoming'); setSel(null) }} />
            <Button mode={filter === 'past' ? 'default' : 'ghost'} text="Vorbei" onClick={() => { setFilter('past'); setSel(null) }} />
            <Button mode="bleed" text="Neu laden" onClick={load} />
          </Inline>
          {error && <Card tone="critical" padding={3} radius={2}><Text size={1}>{error}</Text></Card>}
          {shown.length === 0 && <Text size={1} muted>{filter === 'past' ? `Keine vergangenen Anmeldungen. Sie werden ${data?.keepDays ?? 60} Tage nach dem Event gelöscht.` : 'Keine kommenden Termine mit Anmeldung.'}</Text>}
          {shown.map((s) => (
            <Card key={s.key} as="button" padding={3} radius={2} tone={current?.key === s.key ? 'primary' : 'default'} onClick={() => { setSel(s.key); setMsg('') }} style={{ textAlign: 'left' }}>
              <Stack gap={2}>
                <Text weight="semibold">{s.title}</Text>
                <Text size={1} muted>{fmt(s.date)} · {s.time}</Text>
                <Text size={1} muted>{s.list.length ? `${s.list.length} Anmeldung${s.list.length === 1 ? '' : 'en'} · ${persons(s.list)}${s.capacity ? ' / ' + s.capacity : ''} Pers.` : 'Noch keine Anmeldungen'}</Text>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Card>

      <Box flex={1} padding={4} style={{ overflow: 'auto' }}>
        {!current ? <Text muted>Wähle links einen Termin.</Text> : (
          <Stack gap={4} style={{ maxWidth: 900 }}>
            <Flex align="center" gap={3} wrap="wrap">
              <Heading size={2}>{current.title}</Heading>
              <Badge tone="positive">Live-Daten</Badge>
              <Box flex={1} />
              <Button mode="ghost" text="Liste kopieren" disabled={!current.list.length} onClick={() => copy(['Name\tPersonen\tE-Mail\tTelefon\tBemerkung', ...current.list.map((r) => [r.name, r.persons, r.email, r.phone, r.note].join('\t'))].join('\n'), 'Liste kopiert. Du kannst sie in Excel oder Numbers einfügen.')} />
              <Button mode="ghost" text="E-Mails kopieren" disabled={!current.list.length} onClick={() => copy(current.list.map((r) => r.email).filter(Boolean).join('; '), 'E-Mail-Adressen kopiert (fürs Bcc-Feld).')} />
            </Flex>
            <Text weight="medium">{fmt(current.date)} · {current.time} Uhr</Text>
            {msg && <Card tone="positive" padding={3} radius={2}><Text size={1}>{msg}</Text></Card>}
            <Grid gridTemplateColumns={3} gap={3}>
              <Card padding={3} radius={2} tone="transparent" border><Stack gap={2}><Heading size={3}>{current.list.length}</Heading><Text size={1} muted>Anmeldungen</Text></Stack></Card>
              <Card padding={3} radius={2} tone={current.capacity && persons(current.list) >= current.capacity ? 'caution' : 'transparent'} border><Stack gap={2}><Heading size={3}>{persons(current.list)}{current.capacity ? ` / ${current.capacity}` : ''}</Heading><Text size={1} muted>Personen</Text></Stack></Card>
              <Card padding={3} radius={2} tone="transparent" border><Stack gap={2}><Heading size={3}>{current.capacity ? Math.max(0, current.capacity - persons(current.list)) : '∞'}</Heading><Text size={1} muted>Plätze frei</Text></Stack></Card>
            </Grid>
            <Card tone="positive" padding={3} radius={2}><Text size={1}>Diese Liste wird {data?.keepDays ?? 60} Tage nach dem Event automatisch gelöscht, am {addDays(current.date, data?.keepDays ?? 60).toLocaleDateString('de-CH')}.</Text></Card>

            {current.list.length > 0 && (
              <Card border radius={2} style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                  <thead><tr>{['Name', 'Pers.', 'Kontakt', 'Bemerkung', ''].map((h) => <th key={h} style={{ textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid var(--card-border-color)' }}><Label size={1}>{h}</Label></th>)}</tr></thead>
                  <tbody>
                    {current.list.map((r) => (
                      <tr key={r.id}>
                        <td style={{ padding: '8px 12px', verticalAlign: 'top' }}><Text size={1}>{r.name}</Text><Box marginTop={2}><Text size={0} muted>{new Date(r.created_at.replace(' ', 'T')).toLocaleString('de-CH', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })} · {r.source}</Text></Box></td>
                        <td style={{ padding: '8px 12px', verticalAlign: 'top' }}><Text size={1}>{r.persons}</Text></td>
                        <td style={{ padding: '8px 12px', verticalAlign: 'top' }}><Text size={1}>{r.email}</Text>{r.phone && <Box marginTop={2}><Text size={1} muted>{r.phone}</Text></Box>}</td>
                        <td style={{ padding: '8px 12px', verticalAlign: 'top' }}><Text size={1}>{r.note || '–'}</Text></td>
                        <td style={{ padding: '8px 12px', verticalAlign: 'top' }}><Button mode="bleed" tone="critical" text="Entfernen" fontSize={1} onClick={async () => {
                          if (!confirm(`${r.name} (${r.persons} Pers.) von der Liste löschen?`)) return
                          try { await call('DELETE', `?id=${r.id}`); setMsg('Anmeldung entfernt.'); load() } catch (e: any) { setMsg(e.message) }
                        }} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            )}

            {current.date >= todayIso() && (
              <Card padding={4} radius={2} border>
                <Stack gap={3}>
                  <Heading size={1}>Anmeldung von Hand erfassen</Heading>
                  <Text size={1} muted>Für Anmeldungen per Telefon oder direkt an der Bar.</Text>
                  <Grid gridTemplateColumns={[1, 2]} gap={3}>
                    <TextInput placeholder="Name" value={manual.name} onChange={(e) => setManual({ ...manual, name: e.currentTarget.value })} />
                    <TextInput type="number" placeholder="Personen" value={manual.persons} onChange={(e) => setManual({ ...manual, persons: e.currentTarget.value })} />
                    <TextInput placeholder="Telefon oder E-Mail" value={manual.contact} onChange={(e) => setManual({ ...manual, contact: e.currentTarget.value })} />
                    <TextInput placeholder="Bemerkung / Teamname" value={manual.note} onChange={(e) => setManual({ ...manual, note: e.currentTarget.value })} />
                  </Grid>
                  <Box><Button tone="primary" text="Hinzufügen" disabled={!manual.name.trim()} onClick={async () => {
                    try { await call('POST', '', { event: current.slug, date: current.date, name: manual.name, persons: Number(manual.persons) || 1, contact: manual.contact, note: manual.note }); setManual({ name: '', persons: '1', contact: '', note: '' }); setMsg('Eingetragen.'); load() } catch (e: any) { setMsg(e.message) }
                  }} /></Box>
                </Stack>
              </Card>
            )}
          </Stack>
        )}
      </Box>
    </Flex>
  )
}

export const anmeldungenTool = (): Tool => ({ name: 'anmeldungen', title: 'Anmeldungen', icon: UsersIcon, component: AnmeldungenTool })
