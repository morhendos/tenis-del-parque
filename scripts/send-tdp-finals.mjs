import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8')
for (const line of env.split('\n')) {
  const m = line.match(/^([A-Z_]+)=(.+)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim()
}

const { generateTdpFinalsEmail, buildFinalsWhatsAppText } = await import('../lib/email/templates/tdpFinalsEmail.js')
const { sendEmail } = await import('../lib/email/resend.js')

const args = process.argv.slice(2)
const DO_SEND = args.includes('--send')
const arg = (name) => { const i = args.indexOf(name); return i !== -1 ? args[i + 1] : null }
const SINGLE_TO = arg('--to')
const SAMPLE_AS = arg('--as')
const FORCE_LANG = arg('--lang')
const SUBJECT_TAG = arg('--tag')
const ONLY = arg('--only')
const REPLACEMENT = args.includes('--replacement')
const LEAGUE_SLUG = arg('--league') || 'sotogrande-silver-autumn-2026'

const SENT_LOG = path.join(__dirname, `tdp-finals-sent-${LEAGUE_SLUG}.json`)
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return fallback } }
const sentLog = readJson(SENT_LOG, [])
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const BASE = 'https://www.tenisdp.es'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=tdp-finals'

const shortName = (fullName) => {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length < 2) return parts[0] || '?'
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`
}

const whatsappDigits = (phone) => {
  let digits = String(phone || '').replace(/[^0-9]/g, '')
  if (digits.startsWith('00')) digits = digits.slice(2)
  if (digits.length === 9 && /^[6789]/.test(digits)) digits = '34' + digits
  return digits.length >= 8 ? digits : ''
}

async function main() {
  await mongoose.connect(process.env.MONGODB_URI)
  const db = mongoose.connection.db

  const league = await db.collection('leagues').findOne({ slug: LEAGUE_SLUG })
  if (!league) throw new Error(`League ${LEAGUE_SLUG} not found`)
  const qualified = league.playoffConfig?.qualifiedPlayers?.groupA || []
  if (!league.playoffConfig?.enabled || qualified.length === 0) throw new Error('Playoffs not initialized for this league')
  const seedOf = new Map(qualified.map(q => [String(q.player), q.seed]))

  const players = await db.collection('players').find({
    registrations: { $elemMatch: { league: league._id, status: { $in: ['active', 'confirmed'] } } }
  }).toArray()
  const byId = new Map(players.map(p => [String(p._id), p]))

  const users = await db.collection('users').find({
    email: { $in: players.map(p => (p.email || '').toLowerCase()).filter(Boolean) }
  }).project({ email: 1, 'preferences.language': 1 }).toArray()
  const userLang = new Map(users.map(u => [u.email, u.preferences?.language]))

  const qfMatches = await db.collection('matches').find({
    league: league._id,
    matchType: 'playoff',
    'playoffInfo.stage': 'quarterfinal'
  }).sort({ 'playoffInfo.matchNumber': 1 }).toArray()

  const rivalOf = new Map()
  const quarterfinals = []
  for (const m of qfMatches) {
    const p1 = String(m.players.player1)
    const p2 = String(m.players.player2)
    rivalOf.set(p1, p2)
    rivalOf.set(p2, p1)
    quarterfinals.push({ player1: shortName(byId.get(p1)?.name), player2: shortName(byId.get(p2)?.name) })
  }

  const build = (p, languageOverride) => {
    const id = String(p._id)
    const email = (p.email || '').toLowerCase().trim()
    const lang = languageOverride || userLang.get(email) || p.preferences?.preferredLanguage
    const language = lang === 'en' ? 'en' : 'es'
    const bracketUrl = `${BASE}/${language}/player/league?leagueId=${league._id}&tab=playoffs&${UTM}`
    const isQualified = seedOf.has(id)
    const rival = isQualified ? byId.get(rivalOf.get(id)) : null
    const digits = rival ? whatsappDigits(rival.whatsapp) : ''
    const whatsappUrl = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(buildFinalsWhatsAppText({ language, rivalFirstName: rival.name.split(' ')[0], playerFirstName: p.name.split(' ')[0] }))}`
      : null
    return {
      name: p.name,
      email,
      language,
      qualified: isQualified,
      data: {
        playerName: p.name,
        language,
        qualified: isQualified,
        seed: seedOf.get(id) || null,
        opponentName: rival ? shortName(rival.name) : null,
        opponentSeed: rival ? seedOf.get(String(rival._id)) || null : null,
        replacement: REPLACEMENT && isQualified,
        whatsappUrl,
        quarterfinals,
        bracketUrl
      }
    }
  }

  let list = players.filter(p => p.email && p.preferences?.emailNotifications !== false).map(p => build(p))
  if (ONLY === 'finalists') list = list.filter(r => r.qualified)
  if (ONLY === 'others') list = list.filter(r => !r.qualified)

  if (SINGLE_TO) {
    const pool = players.filter(p => p.email)
    const samplePlayer = SAMPLE_AS === 'other'
      ? pool.find(p => !seedOf.has(String(p._id)))
      : (SAMPLE_AS && pool.find(p => p.email.toLowerCase() === SAMPLE_AS.toLowerCase() || p.name.toLowerCase().includes(SAMPLE_AS.toLowerCase())))
        || pool.find(p => seedOf.has(String(p._id)))
    const sample = build(samplePlayer, FORCE_LANG || 'es')
    list = [{ ...sample, email: SINGLE_TO }]
  }

  console.log(`League: ${league.slug}`)
  console.log(`Quarterfinals: ${quarterfinals.map(m => `${m.player1} vs ${m.player2}`).join(' | ')}`)
  console.log(`Recipients: ${list.length}${SINGLE_TO ? ' (single --to)' : ''}${DO_SEND || SINGLE_TO ? '' : '  [DRY RUN - nothing sent]'}\n`)

  let ok = 0, fail = 0, skipped = 0, i = 0
  for (const r of list) {
    i++
    const summary = r.qualified
      ? `FINALIST seed ${r.data.seed} vs ${r.data.opponentName} | whatsapp ${r.data.whatsappUrl ? 'yes' : 'NO'}`
      : 'not qualified'
    if (!DO_SEND && !SINGLE_TO) {
      console.log(`${r.name} | ${r.language} | ${summary}`)
      continue
    }
    if (DO_SEND && sentLog.includes(r.email)) {
      skipped++
      console.log(`[${i}/${list.length}] SKIP (already sent) ${r.email}`)
      continue
    }
    const { subject, html, text } = generateTdpFinalsEmail(r.data)
    const res = await sendEmail({ to: r.email, subject: SUBJECT_TAG ? `${subject} [${SUBJECT_TAG}]` : subject, html, text })
    if (res.success) {
      ok++
      console.log(`[${i}/${list.length}] SENT ${r.email} (${summary})`)
      if (DO_SEND) {
        sentLog.push(r.email)
        fs.writeFileSync(SENT_LOG, JSON.stringify(sentLog, null, 2))
      }
    } else {
      fail++
      console.log(`[${i}/${list.length}] FAILED ${r.email}: ${res.error}`)
    }
    await sleep(700)
  }

  if (DO_SEND || SINGLE_TO) console.log(`\nSent: ${ok}, failed: ${fail}, skipped (already sent): ${skipped}`)
  await mongoose.disconnect()
}

main().catch(e => { console.error(e); process.exit(1) })
