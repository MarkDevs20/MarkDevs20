// Run from the repository root with GITHUB_TOKEN set, or use the Actions workflow.
import { writeFile } from 'node:fs/promises'
import { rankCard, renderCards, viewsCard } from './cards.mjs'

const login = 'MarkDevs20'
const today = new Date().toISOString().slice(0, 10)
const start = today.slice(0, 4) + '-01-01'

async function queryUser(query, variables) {
  const token = process.env.GITHUB_TOKEN
  if (!token) throw new Error('Set GITHUB_TOKEN to read the GitHub GraphQL API.')
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { login, ...variables } }),
    signal: AbortSignal.timeout(30_000),
  })
  if (!response.ok) throw new Error('GitHub API returned ' + response.status)
  const { data, errors } = await response.json()
  if (errors) throw new Error(errors.map(e => e.message).join('\n'))
  return data.user
}

const { contributionsCollection } = await queryUser(`
  query Calendar($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }`, { from: start + 'T00:00:00Z', to: today + 'T23:59:59Z' })

const days = contributionsCollection.contributionCalendar.weeks
  .flatMap(week => week.contributionDays)
  .filter(day => start <= day.date && day.date <= today)
if (days.length !== 1 + (Date.parse(today) - Date.parse(start)) / 86_400_000) {
  throw new Error('Incomplete contribution calendar, keeping the existing cards.')
}

const cards = renderCards(login, days)

// Each provider is independent. Keep the previous SVG if a badge is unavailable.
async function refreshMetric(name, url, render) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    cards[name] = render(await response.text(), login)
  } catch (error) {
    console.warn(`Keeping previous ${name} card: ${error.message}`)
  }
}

await Promise.all([
  refreshMetric('rank', `https://ghcommits.com/api/badge/${login}.svg`, rankCard),
  refreshMetric('views', `https://komarev.com/ghpvc/?username=${login}&style=flat-square`, viewsCard),
])

for (const [name, svg] of Object.entries(cards)) {
  await writeFile(new URL('./cards/' + name + '.svg', import.meta.url), svg)
}
