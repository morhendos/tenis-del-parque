'use client'

import { playerFetch } from '@/lib/utils/playerApi'
import { formatPlayerNameForPublic } from '@/lib/utils/playerNameUtils'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import useSWR from 'swr'
import confetti from 'canvas-confetti'

const LIVE = false
const TEST_EMAILS = ['tomasz@skilling.com']
const SHOW_MS = 4200
const FADE_MS = 600
const GOLD = '#FBBF24'

const text = {
  es: {
    top: 'Fase regular completada',
    titleLead: '¡Estás en las',
    rival: name => `Cuartos de final vs ${name}`,
    fallback: '¡A por todas!'
  },
  en: {
    top: 'Regular season complete',
    titleLead: "You're in the",
    rival: name => `Quarterfinal vs ${name}`,
    fallback: "Let's go!"
  }
}

const idOf = value => String(value?._id || value || '')
const storageKey = leagueId => `tdp-finals-celebrated-${leagueId}`

function isQualified(playoffConfig, playerId) {
  const groups = playoffConfig?.qualifiedPlayers || {}
  return [...(groups.groupA || []), ...(groups.groupB || [])].some(q => idOf(q.player) === playerId)
}

function findFinalsRegistration(player, { includeCelebrated = false } = {}) {
  const playerId = idOf(player)
  return (player?.registrations || []).find(r => {
    const config = r.league?.playoffConfig
    if (!config?.enabled || !String(config.currentPhase || '').startsWith('playoffs')) return false
    if (!isQualified(config, playerId)) return false
    if (includeCelebrated) return true
    if (r.finalsCelebratedAt) return false
    try {
      if (localStorage.getItem(storageKey(idOf(r.league)))) return false
    } catch {}
    return true
  })
}

function findRivalName(matches, leagueId, playerId) {
  const quarterfinal = (matches || []).find(m =>
    m.matchType === 'playoff' &&
    m.playoffInfo?.stage === 'quarterfinal' &&
    idOf(m.league) === leagueId
  )
  if (!quarterfinal) return null
  const { player1, player2 } = quarterfinal.players || {}
  const rival = idOf(player1) === playerId ? player2 : player1
  return rival?.name ? formatPlayerNameForPublic(rival.name) : null
}

export default function FinalsCelebration({ player, language = 'es' }) {
  const [phase, setPhase] = useState('hidden')
  const [rivalName, setRivalName] = useState(null)
  const startedRef = useRef(false)
  const timersRef = useRef([])
  const { data: matchesData, error: matchesError } = useSWR(player ? '/api/player/matches' : null)
  const matchesSettled = !!matchesData || !!matchesError
  const t = text[language] || text.es

  useEffect(() => {
    if (!player || !matchesSettled || startedRef.current) return
    const isTester = TEST_EMAILS.includes((player.email || '').toLowerCase())
    const forced = isTester && new URLSearchParams(window.location.search).get('celebrate') === 'finals'
    if (!LIVE && !forced) return

    const registration = findFinalsRegistration(player, { includeCelebrated: forced })
    if (!forced && !registration) return

    startedRef.current = true
    const leagueId = registration ? idOf(registration.league) : null

    if (registration && !forced) {
      try {
        localStorage.setItem(storageKey(leagueId), '1')
      } catch {}
      playerFetch('/api/player/season-celebration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leagueId, type: 'finals' })
      }).catch(() => {})
    }

    setRivalName(leagueId ? findRivalName(matchesData?.matches, leagueId, idOf(player)) : null)
    setPhase('in')
    fireConfetti()
    timersRef.current.push(setTimeout(() => setPhase('out'), SHOW_MS))
    timersRef.current.push(setTimeout(() => setPhase('hidden'), SHOW_MS + FADE_MS))
  }, [player, matchesSettled, matchesData])

  useEffect(() => () => timersRef.current.forEach(clearTimeout), [])

  const close = () => {
    if (phase !== 'in') return
    timersRef.current.forEach(clearTimeout)
    setPhase('out')
    timersRef.current = [setTimeout(() => setPhase('hidden'), FADE_MS)]
  }

  if (phase === 'hidden' || typeof document === 'undefined') return null

  return createPortal(
    <div
      onClick={close}
      className="fixed inset-0 z-[100] flex items-center justify-center px-6 cursor-pointer"
      style={{
        background: 'radial-gradient(circle at 50% 40%, rgba(86, 51, 128, 0.92), rgba(20, 10, 36, 0.92))',
        opacity: phase === 'out' ? 0 : 1,
        transition: `opacity ${FADE_MS}ms ease`,
        animation: 'tdpFinalsFadeIn 300ms ease'
      }}
    >
      <style>{`
        @keyframes tdpFinalsFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes tdpFinalsPop {
          0% { transform: scale(0.4); opacity: 0 }
          60% { transform: scale(1.08); opacity: 1 }
          100% { transform: scale(1) }
        }
        @keyframes tdpFinalsRise { from { transform: translateY(12px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
        @keyframes tdpFinalsTrophy {
          0% { transform: scale(0) rotate(-20deg); opacity: 0 }
          60% { transform: scale(1.2) rotate(8deg); opacity: 1 }
          100% { transform: scale(1) rotate(0deg) }
        }
      `}</style>
      <div className="text-center select-none">
        <div
          className="text-6xl sm:text-7xl"
          style={{ animation: 'tdpFinalsTrophy 800ms cubic-bezier(0.2, 0.9, 0.3, 1.2) 100ms both', filter: 'drop-shadow(0 6px 24px rgba(251, 191, 36, 0.45))' }}
        >
          🏆
        </div>
        <div
          className="mt-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-purple-200"
          style={{ animation: 'tdpFinalsRise 500ms ease 450ms both' }}
        >
          {t.top}
        </div>
        <div
          className="mt-3 text-4xl sm:text-6xl font-extrabold text-white leading-tight"
          style={{ animation: 'tdpFinalsPop 700ms cubic-bezier(0.2, 0.9, 0.3, 1.2) 600ms both', textShadow: '0 4px 24px rgba(0,0,0,0.35)' }}
        >
          {t.titleLead} <span className="whitespace-nowrap">TDP Finals!</span>
        </div>
        <div
          className="mt-4 text-xl sm:text-2xl font-bold"
          style={{ color: GOLD, animation: 'tdpFinalsRise 500ms ease 1100ms both' }}
        >
          {rivalName ? t.rival(rivalName) : t.fallback}
        </div>
      </div>
    </div>,
    document.body
  )
}

function fireConfetti() {
  const colors = [GOLD, '#F59E0B', '#FDE68A', '#ffffff', '#7c3aed']
  const base = { zIndex: 101, colors, disableForReducedMotion: true }
  setTimeout(() => {
    confetti({ ...base, particleCount: 140, spread: 100, startVelocity: 48, origin: { y: 0.6 } })
  }, 600)
  setTimeout(() => {
    confetti({ ...base, particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
    confetti({ ...base, particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
  }, 1100)
  setTimeout(() => {
    confetti({ ...base, particleCount: 80, spread: 140, startVelocity: 30, scalar: 0.9, origin: { y: 0.35 } })
  }, 1900)
}
