import { spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, it } from 'vitest'

const scriptPath = fileURLToPath(new URL('../scripts/format-release-notes.mjs', import.meta.url))

function runFormatter(changelog, version = '3.0.0') {
  const cwd = mkdtempSync(join(tmpdir(), 'semverint-release-notes-'))
  try {
    writeFileSync(join(cwd, 'CHANGELOG.json'), JSON.stringify(changelog))
    return spawnSync(process.execPath, [scriptPath, version], { cwd, encoding: 'utf8' })
  } finally {
    rmSync(cwd, { recursive: true })
  }
}

function entry(comments, version = '3.0.0', tag = `semverint_v${version}`) {
  return { version, tag, comments }
}

it('emits a lone major note verbatim and excludes other versions and none comments', () => {
  const comment = '### Migration\n\nRecompute stored integers.\n\n```js\n  convert(version)\n```\n'
  const result = runFormatter({
    name: 'semverint',
    entries: [
      entry({ major: [{ comment: 'Older change' }] }, '2.0.0'),
      entry({ major: [{ comment, author: 'author@example.com' }], none: [{ comment: 'Internal change' }] }),
    ],
  })

  expect(result.status).toBe(0)
  expect(result.stdout).toBe(comment)
})

it('groups notes in release order across entries and preserves standalone Markdown', () => {
  const result = runFormatter({
    name: 'semverint',
    entries: [
      entry({ patch: [{ comment: 'Fix conversion' }] }),
      entry({ minor: [{ comment: '- First item\n- Second item' }], major: [{ comment: 'Change encoding' }] }),
    ],
  })

  expect(result.status).toBe(0)
  expect(result.stdout).toBe(
    '## Major changes\n\nChange encoding\n\n## Minor changes\n\n- First item\n- Second item\n\n## Patches\n\nFix conversion\n',
  )
})

it.each([
  ['a different package', { name: 'other', entries: [] }, 'changelog name'],
  ['a missing version', { name: 'semverint', entries: [entry({}, '2.0.0')] }, 'No changelog entry'],
  ['a mismatched tag', { name: 'semverint', entries: [entry({}, '3.0.0', 'semverint_v3.0.1')] }, 'changelog tag'],
  [
    'empty release notes',
    { name: 'semverint', entries: [entry({ patch: [{ comment: '  ' }], none: [{ comment: 'Internal change' }] })] },
    'No release notes',
  ],
])('rejects %s without emitting release notes', (_description, changelog, error) => {
  const result = runFormatter(changelog)

  expect(result.status).toBe(1)
  expect(result.stdout).toBe('')
  expect(result.stderr).toContain(error)
})
