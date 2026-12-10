import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { register } from 'module'
import mongoose from 'mongoose'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const env = fs.readFileSync(path.join(__dirname, '..', '.env.local'), 'utf8')
for (const line of env.split('\n')) {
  const m = line.match(/^([A-Za-z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '')
}

register('./alias-loader.mjs', import.meta.url)

const args = process.argv.slice(2)
const flag = (name) => args.includes(`--${name}`)
const value = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : null
}

const slug = value('league')
const file = value('file')
if (!slug || !file) {
  console.log('Usage: node scripts/post-community-announcement.mjs --league <slug> --file <json with text + textEn> [--pin] [--push] [--send]')
  process.exit(1)
}
const { text, textEn } = JSON.parse(fs.readFileSync(file, 'utf8'))

const League = (await import('@/lib/models/League')).default
const Player = (await import('@/lib/models/Player')).default
const LeaguePost = (await import('@/lib/models/LeaguePost')).default
const { notifyAdminPost } = await import('@/lib/services/leagueFeedService')

await mongoose.connect(process.env.MONGODB_URI)

const league = await League.findOne({ slug }).select('name slug').lean()
if (!league) {
  console.log(`League ${slug} not found`)
  await mongoose.disconnect()
  process.exit(1)
}
const players = await Player.countDocuments({
  registrations: { $elemMatch: { league: league._id, status: { $in: ['active', 'confirmed'] } } }
})
const duplicate = await LeaguePost.findOne({ league: league._id, kind: 'admin', text, deletedAt: null }).select('_id createdAt').lean()

console.log(`League: ${league.name} (${league.slug})`)
console.log(`Players: ${players}`)
console.log(`Pin: ${flag('pin')}  Push: ${flag('push')}`)
console.log(`ES: ${text}`)
console.log(`EN: ${textEn}`)

if (duplicate) {
  console.log(`Same post already exists (${duplicate._id}, ${duplicate.createdAt.toISOString()}) - nothing done`)
} else if (!flag('send')) {
  console.log('Dry run - add --send to post')
} else {
  const post = await LeaguePost.create({ league: league._id, kind: 'admin', text, textEn, pinned: flag('pin') })
  console.log(`Posted ${post._id}`)
  if (flag('push')) {
    await notifyAdminPost(post)
    console.log('Push sent')
  }
}

await mongoose.disconnect()
process.exit(0)
