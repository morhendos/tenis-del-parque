const LOGO_URL = 'https://www.tenisdp.es/email/logo.png'
const HERO_URL = 'https://www.tenisdp.es/email/tdp-finals-hero.jpg'

const content = {
  es: {
    eyebrow: 'Temporada de Otoño 2026',
    band: 'TDP Finals',
    greeting: (name) => `Hola ${name},`,
    playBy: 'domingo 13 de diciembre',
    finalist: {
      subject: '¡Estás en las TDP Finals! 🏆',
      preheader: 'Has terminado entre los 8 mejores. Tus cuartos de final se juegan esta semana.',
      intro: 'La fase regular ha terminado y has acabado entre los <strong>8 mejores</strong>. ¡Enhorabuena! Estás en las TDP Finals.',
      matchTitle: 'Tus cuartos de final',
      seed: (n) => `Cabeza de serie nº ${n}`,
      deadline: (date) => `Jugad antes del <strong>${date}</strong>`,
      howTitle: 'Cómo funciona',
      how: [
        'Una ronda por semana, como siempre.',
        'Eliminación directa: quien gana pasa a la siguiente ronda.',
        'Al mejor de 3 sets, con super tie-break en el tercero.',
        'Quien gana apunta el resultado en la app.'
      ],
      ctaWhatsApp: (name) => `Escribir a ${name} por WhatsApp`,
      ctaBracket: 'Ver el cuadro',
      whatsappText: (rival, me) => `Hola ${rival}, soy ${me}. Nos toca en cuartos de final de las TDP Finals. ¿Cuándo te viene bien jugar esta semana?`,
      outro: '¡Mucha suerte y a disfrutar!'
    },
    other: {
      subject: 'Fin de la fase regular. Empiezan las TDP Finals 🏆',
      preheader: 'Gracias por jugar esta temporada. Los 8 mejores juegan ahora las TDP Finals.',
      intro: 'La fase regular ha terminado. <strong>Gracias por jugar esta temporada</strong>, la liga es mejor contigo.',
      second: 'Los 8 primeros de la clasificación juegan ahora las TDP Finals. Esta vez no has entrado, pero puedes seguir el cuadro en la app y ver quién se lleva el título.',
      matchesTitle: 'Cuartos de final',
      ctaBracket: 'Ver el cuadro',
      outro: 'Pronto te contaremos las novedades de la próxima temporada. ¡Nos vemos en la pista!'
    },
    signoff: 'Tenis del Parque. Tu dosis semanal de tenis.',
    unsubscribe: '¿No quieres recibir estos emails? Responde a este correo y te damos de baja.'
  },
  en: {
    eyebrow: 'Autumn Season 2026',
    band: 'TDP Finals',
    greeting: (name) => `Hi ${name},`,
    playBy: 'Sunday, December 13',
    finalist: {
      subject: "You're in the TDP Finals! 🏆",
      preheader: 'You finished in the top 8. Your quarterfinal is played this week.',
      intro: "The regular season is over and you finished in the <strong>top 8</strong>. Congratulations! You're in the TDP Finals.",
      matchTitle: 'Your quarterfinal',
      seed: (n) => `Seed #${n}`,
      deadline: (date) => `Play by <strong>${date}</strong>`,
      howTitle: 'How it works',
      how: [
        'One round per week, as always.',
        'Knockout: the winner goes on to the next round.',
        'Best of 3 sets, with a super tiebreak in the third.',
        'The winner enters the result in the app.'
      ],
      ctaWhatsApp: (name) => `Message ${name} on WhatsApp`,
      ctaBracket: 'See the bracket',
      whatsappText: (rival, me) => `Hi ${rival}, this is ${me}. We play each other in the TDP Finals quarterfinals. When would suit you this week?`,
      outro: 'Good luck and enjoy!'
    },
    other: {
      subject: 'The regular season is over. The TDP Finals begin 🏆',
      preheader: 'Thanks for playing this season. The top 8 now play the TDP Finals.',
      intro: 'The regular season is over. <strong>Thanks for playing this season</strong>, the league is better with you in it.',
      second: "The top 8 in the standings now play the TDP Finals. You didn't make it in this time, but you can follow the bracket in the app and see who takes the title.",
      matchesTitle: 'Quarterfinals',
      ctaBracket: 'See the bracket',
      outro: "We'll share news about next season soon. See you on the court!"
    },
    signoff: 'Tenis del Parque. Your weekly dose of tennis.',
    unsubscribe: "Don't want these emails? Reply to this email and we'll remove you."
  }
}

const strip = (html) => html.replace(/<[^>]+>/g, '')

export function buildFinalsWhatsAppText({ language = 'es', rivalFirstName, playerFirstName }) {
  const t = content[language] || content.es
  return t.finalist.whatsappText(rivalFirstName, playerFirstName)
}

export function generateTdpFinalsEmail({
  playerName,
  language = 'es',
  qualified = false,
  seed = null,
  opponentName = null,
  opponentSeed = null,
  whatsappUrl = null,
  quarterfinals = [],
  bracketUrl = 'https://www.tenisdp.es/player/league?tab=playoffs',
  playBy = null,
  heroUrl = HERO_URL,
  logoUrl = LOGO_URL
}) {
  const t = content[language] || content.es
  const v = qualified ? t.finalist : t.other
  const firstName = (playerName || '').split(' ')[0] || (language === 'es' ? 'jugador' : 'player')
  const date = playBy || t.playBy
  const rivalFirstName = (opponentName || '').split(' ')[0]

  const finalistBlock = qualified ? `
      <div style="font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #7a5ba3; font-weight: 700; margin: 0 0 8px 0;">${v.matchTitle}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #eee7f5; border-radius: 12px; margin: 0 0 16px 0;">
        <tr>
          <td width="42%" style="padding: 18px 12px; text-align: center;">
            <div style="font-size: 17px; font-weight: 700; color: #1f2937;">${firstName}</div>
            ${seed ? `<div style="font-size: 12px; color: #7a5ba3; margin-top: 2px;">${v.seed(seed)}</div>` : ''}
          </td>
          <td width="16%" style="padding: 18px 4px; text-align: center; font-size: 13px; font-weight: 700; color: #9ca3af;">vs</td>
          <td width="42%" style="padding: 18px 12px; text-align: center;">
            <div style="font-size: 17px; font-weight: 700; color: #1f2937;">${opponentName || '?'}</div>
            ${opponentSeed ? `<div style="font-size: 12px; color: #7a5ba3; margin-top: 2px;">${v.seed(opponentSeed)}</div>` : ''}
          </td>
        </tr>
      </table>
      <div style="background: #f5f1fa; border-radius: 12px; text-align: center; padding: 14px 16px; margin: 0 0 20px 0; font-size: 16px; color: #3d2360;">📅 ${v.deadline(date)}</div>
      <div style="font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #7a5ba3; font-weight: 700; margin: 0 0 8px 0;">${v.howTitle}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 8px 0;">
        ${v.how.map((line) => `<tr><td width="20" valign="top" style="padding: 3px 0; color: #563380; font-weight: 700;">•</td><td style="padding: 3px 0; color: #4b5563; font-size: 15px;">${line}</td></tr>`).join('')}
      </table>` : ''

  const otherBlock = !qualified ? `
      <p style="margin: 0 0 20px 0; color: #4b5563;">${v.second}</p>
      ${quarterfinals.length ? `<div style="font-size: 13px; letter-spacing: 1px; text-transform: uppercase; color: #7a5ba3; font-weight: 700; margin: 0 0 8px 0;">${v.matchesTitle}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #eee7f5; border-radius: 12px; margin: 0 0 8px 0;">
        ${quarterfinals.map((m, i) => `<tr><td style="padding: 12px 16px; text-align: center; color: #1f2937;${i ? ' border-top: 1px solid #eee7f5;' : ''}"><strong>${m.player1}</strong> <span style="color: #9ca3af;">vs</span> <strong>${m.player2}</strong></td></tr>`).join('')}
      </table>` : ''}` : ''

  const primaryCta = qualified && whatsappUrl
    ? `<a href="${whatsappUrl}" style="display: inline-block; background-color: #16a34a; color: white !important; padding: 16px 32px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px;">${v.ctaWhatsApp(rivalFirstName)}</a>`
    : `<a href="${bracketUrl}" style="display: inline-block; background-color: #563380; color: white !important; padding: 16px 40px; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 16px;">${v.ctaBracket}</a>`

  const secondaryCta = qualified && whatsappUrl
    ? `<div style="text-align: center; margin: 0 0 8px 0;"><a href="${bracketUrl}" style="color: #563380; font-weight: 600; font-size: 15px;">${v.ctaBracket}</a></div>`
    : ''

  const html = `<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${v.subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #1f2937; margin: 0; padding: 0; background-color: #f9fafb;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f9fafb" style="background-color: #f9fafb;">
    <tr>
      <td align="center" style="padding: 28px 12px;">
  <div style="display: none; max-height: 0; overflow: hidden;">${v.preheader}</div>
  <div style="max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e5e7eb; border-radius: 16px; overflow: hidden; text-align: left;">
    <div style="padding: 18px 32px; text-align: center; background: #ffffff; border-radius: 16px 16px 0 0;">
      <img src="${logoUrl}" alt="Tenis del Parque" width="180" style="width: 180px; height: auto;">
    </div>
    ${heroUrl ? `
    <img src="${heroUrl}" alt="${t.band}" width="600" style="width: 100%; max-width: 600px; height: auto; display: block;">` : ''}
    <div style="background: linear-gradient(135deg, #563380, #3d2360); color: white; padding: 24px 32px; text-align: center;">
      <div style="font-size: 13px; letter-spacing: 2px; text-transform: uppercase; opacity: 0.9;">${t.eyebrow}</div>
      <div style="font-size: 28px; font-weight: 700; margin-top: 4px; line-height: 1.25;">🏆 ${t.band}</div>
    </div>
    <div style="padding: 32px;">
      <p style="margin: 0 0 12px 0; font-size: 16px;">${t.greeting(firstName)}</p>
      <p style="margin: 0 0 20px 0; color: #4b5563;">${v.intro}</p>
      ${finalistBlock}${otherBlock}
      <div style="text-align: center; margin: 28px 0 16px 0;">
        ${primaryCta}
      </div>
      ${secondaryCta}
      <p style="margin: 24px 0 0 0; color: #4b5563;">${v.outro}</p>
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

  const text = (qualified ? [
    t.greeting(firstName),
    '',
    strip(v.intro),
    '',
    `${v.matchTitle}: ${firstName} vs ${opponentName || '?'}`,
    strip(v.deadline(date)),
    '',
    `${v.howTitle}:`,
    ...v.how.map((line) => `- ${line}`),
    '',
    ...(whatsappUrl ? [`${v.ctaWhatsApp(rivalFirstName)}: ${whatsappUrl}`] : []),
    `${v.ctaBracket}: ${bracketUrl}`,
    '',
    v.outro,
    '',
    t.unsubscribe
  ] : [
    t.greeting(firstName),
    '',
    strip(v.intro),
    '',
    v.second,
    '',
    ...(quarterfinals.length ? [`${v.matchesTitle}:`, ...quarterfinals.map((m) => `- ${m.player1} vs ${m.player2}`), ''] : []),
    `${v.ctaBracket}: ${bracketUrl}`,
    '',
    v.outro,
    '',
    t.unsubscribe
  ]).join('\n')

  return { subject: v.subject, html, text }
}
