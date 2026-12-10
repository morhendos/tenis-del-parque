const LOGO_URL = 'https://www.tenisdp.es/email/logo.png'

const content = {
  es: {
    subject: 'Última semana de la fase regular 🎾',
    preheader: 'Juega tus partidos pendientes antes del domingo 6 de diciembre. Los 8 mejores van a las TDP Finals.',
    eyebrow: 'Temporada de Otoño 2026',
    band: 'Última semana de la fase regular',
    greeting: (name) => `Hola ${name},`,
    introPending: (n) => `Ya estamos en la última semana de la fase regular. Te ${n === 1 ? 'queda' : 'quedan'} <strong>${n} ${n === 1 ? 'partido pendiente' : 'partidos pendientes'}</strong>. Intenta ${n === 1 ? 'jugarlo' : 'jugarlos'} esta semana, por favor.`,
    introDone: 'Ya estamos en la última semana de la fase regular. Tú ya has jugado todos tus partidos. ¡Buen trabajo!',
    matchesTitle: 'Tus partidos pendientes',
    round: 'Ronda',
    deadline: 'Partidos pendientes hasta el <strong>domingo 6 de diciembre</strong>',
    teaserTitle: '🏆 Y después... las TDP Finals',
    teaserText: 'Los 8 mejores jugadores de la clasificación se clasifican para la fase de playoffs. Más detalles la semana que viene.',
    ctaMatches: 'Ver mis partidos',
    ctaStandings: 'Ver la clasificación',
    outro: '¡Mucha suerte y a disfrutar!',
    signoff: 'Tenis del Parque. Tu dosis semanal de tenis.',
    unsubscribe: '¿No quieres recibir estos emails? Responde a este correo y te damos de baja.'
  },
  en: {
    subject: 'Last week of the regular season 🎾',
    preheader: 'Play your pending matches by Sunday, December 6. The 8 best players go to the TDP Finals.',
    eyebrow: 'Autumn Season 2026',
    band: 'Last week of the regular season',
    greeting: (name) => `Hi ${name},`,
    introPending: (n) => `We're now in the last week of the regular season. You still have <strong>${n} pending ${n === 1 ? 'match' : 'matches'}</strong>. Please try to play ${n === 1 ? 'it' : 'them'} this week.`,
    introDone: "We're now in the last week of the regular season. You've already played all your matches. Nice work!",
    matchesTitle: 'Your pending matches',
    round: 'Round',
    deadline: 'Pending matches by <strong>Sunday, December 6</strong>',
    teaserTitle: '🏆 And then... the TDP Finals',
    teaserText: 'The 8 best players in the standings qualify for the playoff phase. More details next week.',
    ctaMatches: 'See my matches',
    ctaStandings: 'See the standings',
    outro: 'Good luck and enjoy!',
    signoff: 'Tenis del Parque. Your weekly dose of tennis.',
    unsubscribe: "Don't want these emails? Reply to this email and we'll remove you."
  }
}

export function generateSeasonLastWeekEmail({ playerName, name, language = 'es', matches = [], matchesUrl, standingsUrl, heroUrl = null, logoUrl = LOGO_URL }) {
  const t = content[language] || content.es
  const firstName = (playerName || name || '').split(' ')[0] || (language === 'es' ? 'jugador' : 'player')
  const pending = [...matches].sort((a, b) => a.round - b.round)
  const hasPending = pending.length > 0
  const url = hasPending
    ? (matchesUrl || `https://www.tenisdp.es/${language}/player/matches`)
    : (standingsUrl || 'https://www.tenisdp.es/player/league')
  const cta = hasPending ? t.ctaMatches : t.ctaStandings
  const intro = hasPending ? t.introPending(pending.length) : t.introDone

  const matchRows = pending.map((m, i) => `
          <tr>
            <td width="96" style="padding: 12px 16px; font-weight: 700; color: #563380; white-space: nowrap;${i ? ' border-top: 1px solid #eee7f5;' : ''}">${t.round} ${m.round}</td>
            <td style="padding: 12px 16px; color: #1f2937;${i ? ' border-top: 1px solid #eee7f5;' : ''}">vs <strong>${m.opponent}</strong></td>
          </tr>`).join('')

  const matchesBlock = hasPending ? `
      <div style="font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #7a5ba3; font-weight: 700; margin: 0 0 8px 0;">${t.matchesTitle}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #eee7f5; border-radius: 12px; margin: 0 0 20px 0;">
        ${matchRows}
      </table>` : ''

  const html = `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${t.subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #1f2937; margin: 0; padding: 0; background-color: #f9fafb;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f9fafb" style="background-color: #f9fafb;">
    <tr>
      <td align="center" style="padding: 28px 12px;">
  <div style="display: none; max-height: 0; overflow: hidden;">${t.preheader}</div>
  <div style="max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; text-align: left;">

    <div style="padding: 18px 32px; text-align: center; background: #ffffff; border-radius: 16px 16px 0 0;">
      <img src="${logoUrl}" alt="Tenis del Parque" width="180" style="width: 180px; height: auto;">
    </div>
    ${heroUrl ? `
    <img src="${heroUrl}" alt="${t.band}" width="600" style="width: 100%; max-width: 600px; height: auto; display: block;">` : ''}

    <div style="background: linear-gradient(135deg, #563380, #3d2360); color: white; padding: 24px 32px; text-align: center;">
      <div style="font-size: 13px; letter-spacing: 2px; text-transform: uppercase; opacity: 0.9;">${t.eyebrow}</div>
      <div style="font-size: 26px; font-weight: 700; margin-top: 4px; line-height: 1.25;">${t.band}</div>
    </div>

    <div style="padding: 32px;">
      <p style="margin: 0 0 12px 0; font-size: 16px;">${t.greeting(firstName)}</p>
      <p style="margin: 0 0 20px 0; color: #4b5563;">${intro}</p>
      ${matchesBlock}
      ${hasPending ? `<div style="background: #f5f1fa; border-radius: 12px; text-align: center; padding: 14px 16px; margin: 4px 0 20px 0; font-size: 16px; color: #3d2360;">📅 ${t.deadline}</div>` : ''}

      <div style="background: linear-gradient(135deg, #f5f1fa, #faf8fd); border: 1px dashed #a683cc; border-radius: 12px; text-align: center; padding: 20px; margin: 20px 0 8px 0;">
        <div style="font-size: 17px; font-weight: 700; color: #563380;">${t.teaserTitle}</div>
        <div style="font-size: 14px; color: #4b5563; margin-top: 6px;">${t.teaserText}</div>
      </div>

      <div style="text-align: center; margin: 28px 0 16px 0;">
        <a href="${url}" style="display: inline-block; background-color: #563380; color: white !important; padding: 16px 40px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px;">${cta}</a>
      </div>

      <p style="margin: 24px 0 0 0; color: #4b5563;">${t.outro}</p>
      <p style="margin: 8px 0 0 0; color: #4b5563;">${t.signoff}</p>
    </div>

    <div style="background-color: #f3f4f6; padding: 20px 32px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #e5e7eb; border-radius: 0 0 16px 16px;">
      <a href="https://www.tenisdp.es" style="color: #563380; text-decoration: none;">tenisdp.es</a><br>
      ${t.unsubscribe}
    </div>
  </div>
  <div style="height: 28px; line-height: 28px; font-size: 1px;">&nbsp;</div>
      </td>
    </tr>
  </table>
</body>
</html>`

  const text = [
    t.greeting(firstName),
    '',
    intro.replace(/<[^>]+>/g, ''),
    ...(hasPending ? ['', `${t.matchesTitle}:`, ...pending.map((m) => `- ${t.round} ${m.round}: vs ${m.opponent}`), '', t.deadline.replace(/<[^>]+>/g, '')] : []),
    '',
    t.teaserTitle,
    t.teaserText,
    '',
    `${cta}: ${url}`,
    '',
    t.outro,
    '',
    t.unsubscribe
  ].join('\n')

  return { subject: t.subject, html, text }
}
