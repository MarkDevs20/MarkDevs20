import { readFileSync } from 'node:fs'

// GitHub renders each poster as a standalone image, so include the original logo inside it.
function logo(file, mime, x, y, size) {
  const data = readFileSync(new URL('../assets/' + file, import.meta.url), 'base64')
  return `<image x="${x}" y="${y}" width="${size}" height="${size}" href="data:image/${mime};base64,${data}"/>`
}

function poster(title, art, width = 440, height = 480) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
<title>${title}</title>
<clipPath id="frame"><rect width="${width}" height="${height}" rx="30"/></clipPath>
<g clip-path="url(#frame)">${art}</g>
</svg>
`
}

function storefront() {
  const awning = Array.from({ length: 9 }, (_, i) => {
    const x = 36 + i * 41
    const edge = -5 + i * 50
    return `<path fill="${i % 2 ? '#e8f8ff' : '#339bff'}" d="M${x} 0h41L${edge + 50} 61h-50Z"/>
      <path fill="${i % 2 ? '#bcddff' : '#1866f7'}" d="M${edge} 61h50v9a25 24 0 0 1-50 0Z"/>`
  }).join('\n')
  return poster('Suki', `
    <defs>
      <linearGradient id="glass" x1="0" y1="1" x2=".9" y2="0">
        <stop stop-color="#124dbd"/><stop offset=".49" stop-color="#071743"/><stop offset="1" stop-color="#143ba2"/>
      </linearGradient>
      <pattern id="tile" width="56" height="56" patternUnits="userSpaceOnUse" x="-4" y="424">
        <rect width="54" height="54" rx="3" fill="#1c69ee"/>
        <path d="M3 51V3H51" stroke="#4198ff" stroke-width="3" fill="none"/>
      </pattern>
      <path id="glint" d="M0 -23Q2 -2 21 0Q2 2 0 23Q-2 2-21 0Q-2-2 0-23"/>
    </defs>
    <rect width="440" height="480" fill="#092465"/>
    <rect x="15" y="61" width="410" height="346" fill="url(#glass)" stroke="#276de4" stroke-width="8"/>
    <path d="M19 95H159L19 284ZM184 95H209L19 348V316ZM421 160V230L298 403H243Z" fill="#8cd8ff" opacity=".08"/>
    <rect width="440" height="62" fill="#1866f7"/>
    <g>${awning}</g>
    <use href="#glint" fill="#75defe" transform="translate(360 151)"/>
    <use href="#glint" fill="#fff" transform="translate(383 168) scale(.48)"/>
    <use href="#glint" fill="#75defe" transform="translate(99 352) scale(.7)"/>
    ${logo('suki.webp', 'webp', 17, 55, 380)}
    <rect y="411" width="440" height="13" fill="#3989ff"/>
    <rect y="410" width="440" height="5" fill="#a9ddff"/>
    <rect y="424" width="440" height="56" fill="url(#tile)"/>
  `)
}

function mountains(style) {
  const trees = [
    [7, 310, 1.3], [40, 327, .82], [71, 330, .53],
    [378, 333, .72], [413, 324, 1.12], [437, 323, 1.45],
  ].map(([x, y, scale]) => `<use href="#pine" transform="translate(${x} ${y}) scale(${scale})"/>`)
  return poster('Tara Baguio · Try it now', `
    ${style}
    <defs>
      <path id="pine" d="M0-124L-19-77L-9-81L-28-41L-15-45L-37-3H37L15-45L28-41L9-81L19-77Z"/>
    </defs>
    <rect width="440" height="480" fill="#fff2d6"/>
    <circle cx="352" cy="82" r="50" fill="#ffbb39"/>
    <path fill="#fffdfa" d="M-10 85H123Q121 70 102 72Q104 47 77 47Q61 48 56 61Q34 54 28 74H-10ZM307 109H460V79H415Q397 55 378 83Q354 78 348 96Q322 92 307 109Z"/>
    <path fill="#c0d8ab" d="M0 120L92 179L336 185L440 129V373H0Z"/>
    <path fill="#9dcca3" d="M0 172Q68 184 168 269L440 187V378H0Z"/>
    <g fill="#347657">${trees.join('\n')}</g>
    <path fill="#185941" d="M0 269Q223 452 440 274V480H0Z"/>
    <path fill="#103e31" d="M0 300Q227 443 440 301V480H0Z"/>
    <path d="M0 310Q218 441 440 310" stroke="#efd56d" stroke-dasharray="10 10" stroke-width="3" fill="none"/>
    ${logo('tara-baguio.svg', 'svg+xml', 53, 9, 334)}
    <g class="enter">
      <rect x="80" y="392" width="280" height="64" rx="32" fill="#cff565"/>
      <text x="199" y="435" text-anchor="middle" font-size="34" fill="#103e31">Try it now</text>
      <path d="M300 435L322 413M300 413H322V435" fill="none" stroke="#103e31" stroke-width="4"/>
    </g>
  `)
}

function finance(style) {
  // Interlocking ellipses form the engraved border around the app's original icon.
  const seal = Array.from({ length: 36 }, (_, i) =>
    `<ellipse rx="117" ry="83" transform="rotate(${i * 5})"/>`).join('\n')
  return poster('FMS · Financial Management System', `
    ${style}
    <defs>
      <pattern id="waves" width="70" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-26)">
        <path d="M0 5Q17.5 -2 35 5T70 5" fill="none" stroke="#256b61" stroke-opacity=".16"/>
      </pattern>
      <path id="ornament" d="M0-18Q3-3 18 0Q3 3 0 18Q-3 3-18 0Q-3-3 0-18" fill="#165e54"/>
    </defs>
    <rect width="880" height="300" fill="#b4ebce"/>
    <rect width="880" height="300" fill="url(#waves)"/>
    <g fill="none" stroke="#165e54">
      <rect x="15" y="15" width="850" height="270" rx="19" stroke-width="3"/>
      <rect x="23" y="23" width="834" height="254" rx="13"/>
      <path d="M296 51H778M296 249H778" stroke-width="2"/>
      <g transform="translate(161 150)" stroke-width="1.1">${seal}</g>
      <circle cx="161" cy="150" r="92" fill="#edffe5" stroke-width="3"/>
      <circle cx="161" cy="150" r="85" stroke-dasharray="2 4" stroke-width="2"/>
    </g>
    ${logo('fms.png', 'png', 82, 70, 154)}
    <use href="#ornament" x="808" y="51"/>
    <use href="#ornament" x="808" y="249"/>
    <g fill="#0b413e" class="enter">
      <text x="293" y="164" font-size="118">FMS</text>
      <text x="298" y="213" font-size="34" class="body">Financial Management System</text>
    </g>
    <g fill="#165e54" transform="translate(710 95) rotate(-12)">
      <rect x="0" y="40" width="20" height="36" rx="4"/>
      <rect x="30" y="20" width="20" height="56" rx="4"/>
      <rect x="60" width="20" height="76" rx="4"/>
    </g>
  `, 880, 300)
}

export function projectPosters(style) {
  return { suki: storefront(), 'tara-baguio': mountains(style), fms: finance(style) }
}
