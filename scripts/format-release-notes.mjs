import { readFileSync } from 'node:fs'

const sections = [
  { type: 'major', heading: 'Major changes' },
  { type: 'minor', heading: 'Minor changes' },
  { type: 'patch', heading: 'Patches' },
]

function formatReleaseNotes(changelog, version) {
  if (changelog.name !== 'semverint') {
    throw new Error('Expected the changelog name to be semverint')
  }

  const entries = changelog.entries.filter(entry => entry.version === version)
  if (entries.length === 0) {
    throw new Error(`No changelog entry for ${version}`)
  }

  const expectedTag = `semverint_v${version}`
  if (entries.some(entry => entry.tag !== expectedTag)) {
    throw new Error(`Expected changelog tag ${expectedTag}`)
  }

  const groups = sections
    .map(({ type, heading }) => {
      const comments = entries.flatMap(entry => entry.comments[type] ?? [])
      const notes = comments.map(({ comment }) => comment).filter(comment => comment.trim().length > 0)
      return { type, heading, notes }
    })
    .filter(({ notes }) => notes.length > 0)

  if (groups.length === 0) {
    throw new Error(`No release notes for ${version}`)
  }

  const [firstGroup] = groups
  if (groups.length === 1 && firstGroup.type === 'major' && firstGroup.notes.length === 1) {
    return firstGroup.notes[0]
  }

  return groups.map(({ heading, notes }) => [`## ${heading}`, ...notes].join('\n\n')).join('\n\n')
}

try {
  const [, , version] = process.argv
  if (!version || process.argv.length !== 3) {
    throw new Error('Usage: node scripts/format-release-notes.mjs <version>')
  }

  const changelog = JSON.parse(readFileSync('CHANGELOG.json', 'utf8'))
  const notes = formatReleaseNotes(changelog, version)
  process.stdout.write(notes.endsWith('\n') ? notes : `${notes}\n`)
} catch (error) {
  process.stderr.write(`${error.message}\n`)
  process.exitCode = 1
}
