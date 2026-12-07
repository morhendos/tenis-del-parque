'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useLanguage } from '@/lib/hooks/useLanguage'
import { useWelcomeModal } from '@/lib/hooks/useWelcomeModal'
import { usePlayerDashboard } from '@/lib/hooks/usePlayerDashboard'
import WelcomeModal from '@/components/ui/WelcomeModal'
import AnnouncementModal from '@/components/ui/AnnouncementModal'
import { TennisPreloaderInline } from '@/components/ui/TennisPreloader'
import DashboardHeader from '@/components/player/DashboardHeader'
import PushNotificationPrompt from '@/components/player/PushNotificationPrompt'
import OpenRankAchievement from '@/components/player/OpenRankAchievement'
import NextMatchCard from '@/components/player/NextMatchCard'
import MiniStandings from '@/components/player/MiniStandings'
import PlayoffStatusCard from '@/components/player/PlayoffStatusCard'
import RecentResults from '@/components/player/RecentResults'
import NoLeaguesCTA from '@/components/player/NoLeaguesCTA'
import InjuryBanner from '@/components/player/InjuryBanner'
import NewSeasonCard from '@/components/player/NewSeasonCard'
import ProfilePromptCard from '@/components/player/ProfilePromptCard'
import FinishRegistrationCard from '@/components/player/FinishRegistrationCard'
import SeasonStartCelebration from '@/components/player/SeasonStartCelebration'
import FinalsCelebration from '@/components/player/FinalsCelebration'
import CourtTipCard from '@/components/player/CourtTipCard'
import CommunityTeaser from '@/components/player/community/CommunityTeaser'
import { dashboardStyles } from '@/styles/dashboard'

export default function PlayerDashboard() {
  const params = useParams()
  const locale = params.locale || 'es'
  const language = locale
  
  const { showWelcome, playerName, closeWelcome } = useWelcomeModal()
  const {
    player,
    loading,
    error,
    recentMatches,
    upcomingMatches,
    standings,
    leagueInfo,
    showFirstRoundAnnouncement,
    handleCloseFirstRoundAnnouncement,
    getDynamicFirstRoundAnnouncement,
    // League-specific announcements
    leagueAnnouncement,
    showLeagueAnnouncement,
    handleCloseLeagueAnnouncement,
    refetch
  } = usePlayerDashboard()

  // All upcoming matches for the dashboard card

  // Show loading with standardized tennis preloader
  if (loading) {
    return (
      <TennisPreloaderInline 
        text={language === 'es' ? 'Cargando dashboard...' : 'Loading dashboard...'}
        locale={language}
      />
    )
  }

  // Connection error - show retry with reload
  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-red-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {language === 'es' ? 'Error de conexión' : 'Connection error'}
          </h2>
          <p className="text-gray-600 mb-6">
            {language === 'es' 
              ? 'No se pudieron cargar tus datos. Comprueba tu conexión e inténtalo de nuevo.' 
              : 'Could not load your data. Check your connection and try again.'}
          </p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-parque-purple to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/25 font-medium"
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {language === 'es' ? 'Recargar página' : 'Reload page'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!player) {
    return (
      <div className="text-center py-12 px-4">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 bg-gradient-to-br from-parque-purple to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            {language === 'es' ? 'Bienvenido al Portal del Jugador' : 'Welcome to Player Portal'}
          </h2>
          <p className="text-gray-600 mb-6">
            {language === 'es' 
              ? 'No se encontraron datos del jugador.' 
              : 'No player data found.'}
          </p>
          <Link
            href={`/${locale}/player/profile`}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-parque-purple to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all transform hover:scale-105 active:scale-95 shadow-lg shadow-purple-500/25 font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            {language === 'es' ? 'Configurar Perfil' : 'Set Up Profile'}
          </Link>
        </div>
      </div>
    )
  }

  // Check if player has no league registrations - show CTA to join a league
  const hasNoLeagues = !player.registrations || player.registrations.length === 0
  
  if (hasNoLeagues) {
    return (
      <NoLeaguesCTA 
        playerName={player.name?.split(' ')[0] || 'Player'} 
        language={language} 
        locale={locale} 
      />
    )
  }

  return (
    <>
      <style jsx global>{dashboardStyles}</style>
      
      <div className="space-y-4 sm:space-y-5">
        {/* Welcome Header with Quick Links */}
        <DashboardHeader player={player} language={language} leagueInfo={leagueInfo} standings={standings} upcomingMatches={upcomingMatches} recentMatches={recentMatches} />
        
        <SeasonStartCelebration player={player} language={language} />
        <FinalsCelebration player={player} language={language} />
        <FinishRegistrationCard player={player} language={language} />
        <NewSeasonCard language={language} locale={locale} placement="top" />

        <ProfilePromptCard player={player} language={language} locale={locale} />

        {/* Injury Status Banner */}
        {(player?.injury?.active || (player?.registrations || []).some(r =>
          ['confirmed', 'active'].includes(r.status) &&
          r.league?.status === 'active'
        )) && (
          <InjuryBanner player={player} language={language} onUpdate={refetch} />
        )}
        
        {/* Push notification prompt - shows once if not enabled */}
        <PushNotificationPrompt language={language} />

        {/* Next Match + Mini Standings - Side by side on desktop */}
        <div className={`grid grid-cols-1 ${leagueInfo?.status === 'active' && upcomingMatches?.length > 0 ? 'lg:grid-cols-2' : ''} gap-4 sm:gap-5`}>
          {/* Next Match - Hero section */}
          <NextMatchCard matches={upcomingMatches} language={language} leagueInfo={leagueInfo} playerName={player?.name?.split(' ')[0] || ''} registrations={player?.registrations || []} />

          {/* Mini Standings or Playoff Status */}
          {leagueInfo?.status !== 'active' ? null : leagueInfo.playoffPhase && leagueInfo.playoffPhase !== 'regular_season' && leagueInfo.playoffPhase !== 'completed' ? (
            <PlayoffStatusCard
              matches={[...(upcomingMatches || []), ...(recentMatches || [])]}
              player={player}
              leagueInfo={leagueInfo}
              language={language}
              locale={locale}
            />
          ) : (
            <MiniStandings 
              standings={standings}
              playerId={player?._id}
              language={language}
              locale={locale}
            />
          )}
        </div>

        <CourtTipCard player={player} hasUpcomingMatch={upcomingMatches?.length > 0} language={language} />

        {leagueInfo?._id && <CommunityTeaser leagueId={leagueInfo._id} language={language} locale={locale} />}

        {/* OpenRank Progress - Gamification element */}
        <OpenRankAchievement player={player} language={language} locale={locale} />

        {/* Recent Results */}
        <RecentResults 
          matches={recentMatches} 
          language={language}
          maxResults={3}
        />

        <NewSeasonCard language={language} locale={locale} placement="bottom" />

        {/* Welcome Modal */}
        <WelcomeModal
          isOpen={showWelcome}
          onClose={closeWelcome}
          playerName={playerName || player?.name || 'Player'}
        />
        
        {/* League-Specific Announcements */}
        {showLeagueAnnouncement && leagueAnnouncement && (
          <AnnouncementModal
            isOpen={true}
            onClose={handleCloseLeagueAnnouncement}
            announcement={leagueAnnouncement}
          />
        )}
      </div>
    </>
  )
}
