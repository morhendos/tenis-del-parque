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

const { generateSeasonLastWeekEmail } = await import('../lib/email/templates/seasonLastWeekEmail.js')
const { sendEmail } = await import('../lib/email/resend.js')

const args = process.argv.slice(2)
const DO_SEND = args.includes('--send')
const arg = (name) => { const i = args.indexOf(name); return i !== -1 ? args[i + 1] : null }
const SINGLE_TO = arg('--to')
const SAMPLE_AS = arg('--as')
const FORCE_LANG = arg('--lang')
const SUBJECT_TAG = arg('--tag')
const LEAGUE_SLUG = arg('--league') || 'sotogrande-silver-autumn-2026'

const SENT_LOG = path.join(__dirname, 'season3-lastweek-sent.json')
const readJson = (f, fallback) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return fallback } }
const sentLog = readJson(SENT_LOG, [])
const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const BASE = 'https://www.tenisdp.es'
const UTM = 'utm_source=email&utm_medium=email&utm_campaign=season3-lastweek'

async function main() {
  await mongoose.connect(process.env.MONGODB_URI)
  const db = mongoose.connection.db

  const league = await db.collection('leagues').findOne({ slug: LEAGUE_SLUG })
  if (!league) throw new Error(`League ${LEAGUE_SLUG} not found`)

  const players = await db.collection('players').find({
    registrations: { $elemMatch: { league: league._id, status: { $in: ['active', 'confirmed'] } } }
  }).toArray()
  const users = await db.collection('users').find({
    email: { $in: players.map(p => (p.email || '').toLowerCase()).filter(Boolean) }
  }).project({ email: 1, 'preferences.language': 1 }).toArray()
  const userLang = new Map(users.map(u => [u.email, u.preferences?.language]))

  const open = await db.collection('matches').find({
    league: league._id,
    status: 'scheduled',
    isBye: { $ne: true },
    matchType: { $ne: 'playoff' }
  }).project({ round: 1, players: 1 }).toArray()
  const ids = [...new Set(open.flatMap(m => [m.players?.player1, m.players?.player2]).filter(Boolean).map(String))]
  const names = new Map((await db.collection('players').find({ _id: { $in: ids.map(id => new mongoose.Types.ObjectId(id)) } }).project({ name: 1 }).toArray()).map(p => [String(p._id), p.name]))
  const pendingByPlayer = new Map()
  for (const m of open) {
    const p1 = m.players?.player1 && String(m.players.player1)
    const p2 = m.players?.player2 && String(m.players.player2)
    if (!p1 || !p2) continue
    for (const [me, rival] of [[p1, p2], [p2, p1]]) {
      if (!pendingByPlayer.has(me)) pendingByPlayer.set(me, [])
      pendingByPlayer.get(me).push({ round: m.round, opponent: names.get(rival) || '?' })
    }
  }

  const build = (p) => {
    const email = p.email.toLowerCase().trim()
    const lang = userLang.get(email) || p.preferences?.preferredLanguage
    const language = lang === 'en' ? 'en' : 'es'
    return {
      name: p.name,
      email,
      language,
      matches: pendingByPlayer.get(String(p._id)) || [],
      matchesUrl: `${BASE}/${language}/player/matches?${UTM}`,
      standingsUrl: `${BASE}/player/league?leagueId=${league._id}&${UTM}`
    }
  }

  let list = players.filter(p => p.email && p.preferences?.emailNotifications !== false).map(build)

  if (SINGLE_TO) {
    const sample = SAMPLE_AS === 'none'
      ? { name: 'Tom', matches: [] }
      : (SAMPLE_AS && list.find(r => r.email === SAMPLE_AS.toLowerCase() || r.name.toLowerCase().includes(SAMPLE_AS.toLowerCase())))
        || [...list].sort((a, b) => b.matches.length - a.matches.length)[0]
    const language = FORCE_LANG || 'es'
    list = [{ ...sample, email: SINGLE_TO, language, matchesUrl: `${BASE}/${language}/player/matches?${UTM}`, standingsUrl: `${BASE}/player/league?leagueId=${league._id}&${UTM}` }]
  }

  console.log(`League: ${league.slug}`)
  console.log(`Open regular-season matches: ${open.length}`)
  console.log(`Recipients: ${list.length}${SINGLE_TO ? ' (single --to)' : ''}${DO_SEND || SINGLE_TO ? '' : '  [DRY RUN - nothing sent]'}\n`)

  let ok = 0, fail = 0, skipped = 0, i = 0
  for (const r of list) {
    i++
    if (!DO_SEND && !SINGLE_TO) {
      console.log(`${r.name} | ${r.language} | ${r.matches.length} pending | ${r.matches.sort((a, b) => a.round - b.round).map(m => `R${m.round} ${m.opponent}`).join(', ')}`)
      continue
    }
    if (DO_SEND && sentLog.includes(r.email)) {
      skipped++
      console.log(`[${i}/${list.length}] SKIP (already sent) ${r.email}`)
      continue
    }
    const { subject, html, text } = generateSeasonLastWeekEmail(r)
    const res = await sendEmail({ to: r.email, subject: SUBJECT_TAG ? `${subject} [${SUBJECT_TAG}]` : subject, html, text })
    if (res.success) {
      ok++
      console.log(`[${i}/${list.length}] SENT ${r.email} (${r.matches.length} pending)`)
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
