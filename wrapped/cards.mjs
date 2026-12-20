import { readFileSync } from 'node:fs'
import { projectPosters } from './projects.mjs'

const ink = '#121212', paper = '#f5f2eb', lime = '#cff565', pink = '#f678a0'
const violet = '#4000eb', peach = '#ff703f', lilac = '#c6b8ff'
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const weekdays = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
const number = value => value.toLocaleString('en-US')
const shortDate = date => `${Number(date.slice(8))} ${months[Number(date.slice(5, 7)) - 1]}`
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Embed the fonts so the SVGs work as standalone images in GitHub's Markdown viewer.
const font = name => readFileSync(new URL(`./fonts/${name}.woff2`, import.meta.url), 'base64')
const style = `<style>
@font-face{font-family:Display;src:url(data:font/woff2;base64,${font('bricolage')}) format('woff2');font-weight:600 800}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${font('jetbrains')}) format('woff2')}
text{font-family:Display,Arial,sans-serif;font-weight:800;letter-spacing:-.025em}
.label{font-family:Mono,monospace;font-weight:400;letter-spacing:.065em}
.body{font-weight:600;letter-spacing:-.01em}
@media (prefers-reduced-motion:no-preference){
  .enter{animation:enter .55s cubic-bezier(.16,1,.3,1) backwards}
  .bar{transform-box:fill-box;transform-origin:bottom;animation:bar .65s ease-out backwards}
}
@keyframes enter{from{opacity:.85;transform:translateY(12px)}}
@keyframes bar{from{transform:scaleY(.25)}}
</style>`

const enter = (index, content) => `<g class="enter" style="animation-delay:${index * 75}ms">${content}</g>`
const rect = (x, y, w, h, r, color) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const text = (x, y, size, value, color = ink, css = '', anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" class="${css}" text-anchor="${anchor}">${escape(value)}</text>`
const label = (x, y, value, color = ink, size = 16, anchor = 'start') =>
  text(x, y, size, value.toUpperCase(), color, 'label', anchor)
const sparkle = (x, y, color) =>
  `<path transform="translate(${x} ${y})" fill="${color}" d="M0-30 Q4-4 30 0 Q4 4 0 30 Q-4 4-30 0 Q-4-4 0-30"/>`

function card(step, height, background, title, content) {
  const foreground = background === paper ? ink : paper
  const progress = [0, 1, 2, 3].map(i =>
    `<g opacity="${i < step ? 1 : .23}">${rect(32 + i * 206, 26, 198, 4, 2, foreground)}</g>`)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="880" height="${height}" viewBox="0 0 880 ${height}" role="img">
<title>${escape(title)}</title>
${style}
${rect(0, 0, 880, height, 32, background)}
${progress.join('')}
${content.join('\n')}
</svg>
`
}

function hero(login, year) {
  return card(1, 460, ink, `Markthropic · ${year} GitHub Wrapped`, [
    `<clipPath id="cover"><rect width="880" height="460" rx="32"/></clipPath>`,
    '<g clip-path="url(#cover)">',
    enter(0, `<circle cx="742" cy="181" r="134" fill="${lime}"/>`),
    enter(1, `<path d="M700 460A180 180 0 0 1 880 280V460Z" fill="${pink}"/>`),
    enter(2, `<g transform="translate(640 312) rotate(-13)">
      ${rect(-66, -66, 132, 132, 20, violet)}
      <path d="M-32-25L-6 0L-32 25M6 25H36" stroke="${paper}" stroke-width="11" fill="none"/>
    </g>`),
    enter(3, sparkle(814, 291, paper)),
    '</g>',
    label(48, 90, `GitHub Wrapped · @${login}`, lime, 16),
    enter(1, text(44, 178, 88, 'Markthropic', paper)),
    enter(2, text(44, 276, 96, year, lime)),
    enter(3, text(44, 366, 96, 'Wrapped', paper)),
    enter(4, text(48, 421, 23, 'Software Engineer', '#c7c4bd', 'body')),
  ])
}

function summarize(days) {
  const monthly = Array(12).fill(0)
  const weekly = Array(7).fill(0)
  let total = 0, streak = 0, longest = 0, peak = days[0]
  for (const day of days) {
    const date = new Date(day.date)
    const count = day.contributionCount
    monthly[date.getUTCMonth()] += count
    weekly[date.getUTCDay()] += count
    total += count
    streak = count ? streak + 1 : 0
    longest = Math.max(longest, streak)
    if (count > peak.contributionCount) peak = day
  }
  const bestMonth = monthly.indexOf(Math.max(...monthly))
  const bestDay = weekly.indexOf(Math.max(...weekly))
  return { monthly, weekly, total, streak, longest, peak, bestMonth, bestDay }
}

function monthChart({ monthly, bestMonth }) {
  const max = Math.max(...monthly, 1)
  return monthly.map((count, i) => {
    const x = 52 + i * 38
    const height = Math.max(5, Math.round(64 * count / max))
    return `<g class="bar" style="animation-delay:${180 + i * 35}ms" opacity="${count && i === bestMonth ? 1 : .32}">
      ${rect(x, 272 - height, 30, height, 6, ink)}
    </g>${label(x + 15, 297, months[i][0], ink, 13, 'middle')}`
  }).join('\n')
}

function stats(days) {
  const summary = summarize(days)
  const { total, streak, longest, monthly, weekly, bestMonth, bestDay, peak } = summary
  const last = days.at(-1).date
  const year = last.slice(0, 4)
  const dailyAverage = (total / days.length).toLocaleString('en-US', { maximumFractionDigits: 1 })
  const tile = (x, title, value, detail, background, color = ink) =>
    rect(x, 333, 266, 210, 28, background) +
    label(x + 22, 374, title, color) +
    text(x + 20, 480, 78, value, color) +
    label(x + 22, 517, detail, color, 14)
  return card(2, 606, ink, `${year} · ${number(total)} contributions · ${longest}-day longest streak`, [
    enter(0, [
      rect(24, 48, 508, 269, 28, lime),
      label(52, 91, 'Contributions'),
      text(46, 189, total >= 100000 ? 96 : 119, number(total)),
      monthChart(summary),
    ].join('\n')),
    enter(1, [
      rect(548, 48, 308, 269, 28, pink),
      label(576, 91, 'Longest streak'),
      text(570, 197, 113, longest),
      text(576, 242, 26, longest === 1 ? 'day in a row' : 'days in a row', ink, 'body'),
      label(576, 291, `Current streak · ${streak} ${streak === 1 ? 'day' : 'days'}`, ink, 13),
    ].join('\n')),
    enter(2, tile(24, 'Best month', total ? months[bestMonth] : '–', `${number(monthly[bestMonth])} contributions`, lilac)),
    enter(3, tile(307, 'Best weekday', total ? weekdays[bestDay].slice(0, 3) : '–',
      total ? `${number(weekly[bestDay])} on ${weekdays[bestDay]}s` : '0 contributions', peach)),
    enter(4, tile(590, 'Peak day', number(peak.contributionCount),
      total ? `On ${shortDate(peak.date)}` : 'No activity yet', violet, paper) + sparkle(810, 382, lime)),
    label(38, 582, `${dailyAverage} contributions per day`, '#ccc9c2', 15),
    label(842, 582, `1 Jan – ${shortDate(last)} ${year}`, '#ccc9c2', 15, 'end'),
  ])
}

// Paths from Simple Icons 11.15.0 (CC0), https://github.com/simple-icons/simple-icons
const icons = JSON.parse(readFileSync(new URL('./tech-icons.json', import.meta.url), 'utf8'))
const icon = (name, x, y, size, fill) =>
  `<path transform="translate(${x} ${y}) scale(${size / 24})" fill="${fill}" d="${icons[name]}"/>`

function stack() {
  const frameworks = [
    ['angular', 'Angular', 'TypeScript', pink],
    ['express', 'Express', 'JavaScript', lime],
    ['springboot', 'Spring Boot', 'Java', lilac],
    ['tauri', 'Tauri 2', 'Rust', peach],
  ]
  const services = [
    ['amazonaws', 'AWS'],
    ['microsoftazure', 'Azure'],
    ['cloudflare', 'Cloudflare'],
    ['grafana', 'Grafana K2'],
  ]
  return card(3, 584, paper, 'Fedora Linux, frameworks, languages, cloud services and monitoring', [
    rect(32, 55, 816, 110, 24, ink),
    icon('fedora', 60, 78, 64, '#83bfff'),
    label(150, 98, 'Operating system', '#c7c4bd', 15),
    text(148, 140, 39, 'Fedora Linux', paper),
    '<path d="M743 89L766 110L743 131M778 131H812" stroke="#cff565" stroke-width="9" fill="none"/>',
    '<g transform="translate(0 130)">',
    label(40, 82, 'Frameworks & languages'),
    ...frameworks.map(([glyph, framework, language, color], i) => {
      const x = 128 + i * 208
      return enter(i, [
        `<circle cx="${x}" cy="163" r="51" fill="${color}"/>`,
        icon(glyph, x - 27, 136, 54, ink),
        text(x, 256, 31, framework, ink, '', 'middle'),
        text(x, 286, 22, language, '#4f4e4a', 'body', 'middle'),
      ].join('\n'))
    }),
    rect(40, 316, 800, 2, 1, '#d6d3cb'),
    label(40, 356, 'Cloud & monitoring'),
    ...services.map(([glyph, name], i) => {
      const x = 128 + i * 208
      const left = x - (name.length < 6 ? 58 : 86)
      return enter(i + 1, icon(glyph, left, 382, 38, ink) + text(left + 46, 409, 24, name, ink, 'body'))
    }),
    '</g>',
  ])
}

function showcase() {
  return card(4, 140, violet, 'Projects I’ve shipped', [
    text(39, 106, 56, 'Projects I’ve shipped', paper),
    enter(1, sparkle(789, 82, lime)),
    enter(2, '<g transform="translate(735 68) scale(.5)">' + sparkle(0, 0, pink) + '</g>'),
  ])
}

function metric(title, value, caption, background, art) {
  const size = Math.min(94, Math.floor(422 / value.length))
  return `<svg xmlns="http://www.w3.org/2000/svg" width="434" height="204" viewBox="0 0 434 204" role="img">
<title>${escape(`${title} · ${value} · ${caption}`)}</title>
${style}
${rect(0, 0, 434, 204, 29, background)}
${label(28, 44, title, ink, 18)}
${text(24, 136, size, value)}
${label(28, 177, caption, ink, 16)}
${enter(1, art)}
</svg>
`
}

export function rankCard(badge) {
  const rank = badge.match(/Ranked #([\d,]+) by GitHub commits/i)?.[1]
  if (!rank) throw new Error('Missing commit rank')
  const top = badge.match(/Top [\d.]+%/i)?.[0]
  const caption = top ? `${top} · GHCommits` : 'GHCommits'
  return metric('GitHub commit rank', '#' + rank, caption, lime, `
    <g transform="translate(342 100) rotate(10)">
      <path d="M-36-39H-61Q-60 2-27 3M36-39H61Q60 2 27 3" fill="none" stroke="#121212" stroke-width="9"/>
      <path d="M-42-51H42V-20Q42 12 7 22V42H28V54H-28V42H-7V22Q-42 12-42-20Z" fill="#121212"/>
      <path d="M0-40L7-26L23-24L11-12L14 4L0-4L-14 4L-11-12L-23-24L-7-26Z" fill="#cff565"/>
    </g>
    <path d="M389 45L410 24M389 24H410V45" stroke="#121212" stroke-width="4" fill="none"/>`)
}

export function viewsCard(badge, login) {
  const views = badge.match(/<text\b[^>]*>\s*([\d,]+)\s*<\/text>/)?.[1]
  if (!views) throw new Error('Missing profile view count')
  return metric('Profile views', number(Number(views.replaceAll(',', ''))), '@' + login, lilac, `
    <g transform="translate(344 102) rotate(-10)">
      <path d="M-72 0Q0-100 72 0Q0 100-72 0Z" fill="#121212"/>
      <circle r="38" fill="#f5f2eb"/>
      <circle r="26" fill="#4000eb"/>
      <circle r="15" fill="#121212"/>
      <circle cx="10" cy="-12" r="7" fill="white"/>
      <path d="M0-62V-78M-33-54L-41-69M33-54L41-69M0 62V78M-33 54L-41 69M33 54L41 69" stroke="#121212" stroke-width="6"/>
    </g>`)
}

export function renderCards(login, days) {
  return {
    hero: hero(login, days[0].date.slice(0, 4)),
    stats: stats(days),
    stack: stack(),
    projects: showcase(),
    ...projectPosters(style),
  }
}
