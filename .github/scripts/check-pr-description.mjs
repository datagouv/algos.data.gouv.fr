import process from 'node:process'
import { fileURLToPath } from 'node:url'

function normalizeHeading(text) {
  return text.trim().toLowerCase().replaceAll('’', '\'')
}

function parseSections(body) {
  const sections = new Map()
  let current
  let fence

  for (const line of body.replace(/<!--[\s\S]*?-->/g, '').split(/\r?\n/)) {
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line)
    if (fenceMatch && (!fence || fenceMatch[1].startsWith(fence))) {
      fence = fence ? undefined : fenceMatch[1]
    }
    const headingMatch = !fence && /^#{1,3}\s+(.+?)\s*$/.exec(line)
    if (headingMatch) {
      current = normalizeHeading(headingMatch[1])
      if (!sections.has(current)) {
        sections.set(current, [])
      }
      continue
    }
    if (current) {
      sections.get(current).push(line)
    }
  }

  return new Map(
    Array.from(sections, ([heading, lines]) => [heading, lines.join('\n').trim()]),
  )
}

function hasFilledSection(sections, acceptedHeadings) {
  return acceptedHeadings.some(heading => Boolean(sections.get(heading)))
}

export function findDescriptionIssues(body) {
  const cleaned = (body ?? '').replace(/<!--[\s\S]*?-->/g, '').trim()
  if (!cleaned) {
    return ['La description de la pull request est vide.']
  }

  const sections = parseSections(body ?? '')
  const issues = []

  if (sections.has('description de l\'algorithme')) {
    if (!hasFilledSection(sections, ['description de l\'algorithme'])) {
      issues.push('La section "## Description de l\'algorithme" est vide.')
    }
    if (!hasFilledSection(sections, ['liste de contrôle', 'vérification', 'checklist'])) {
      issues.push('La section "## Liste de contrôle" manque ou est vide.')
    }
    return issues
  }

  if (!hasFilledSection(sections, ['description'])) {
    issues.push('La section "## Description" manque ou est vide.')
  }
  if (!hasFilledSection(sections, ['vérification', 'comment vérifier', 'comment tester'])) {
    issues.push('La section "## Vérification" manque ou est vide.')
  }

  return issues
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const issues = findDescriptionIssues(process.env.PR_BODY)
  for (const issue of issues) {
    console.error(issue)
  }
  if (issues.length > 0) {
    console.error('\nConsulter CONTRIBUTING.md pour les gabarits de pull request.')
    process.exit(1)
  }
  console.log('Description de pull request valide.')
}
