import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = fileURLToPath(new URL('../', import.meta.url))
const lintRoots = ['src', 'e2e'].map((directory) => path.join(projectRoot, directory))
const lintableExtensions = new Set(['.ts', '.tsx'])

function collectSourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = path.join(directory, entry.name)
    if (entry.isDirectory()) return collectSourceFiles(absolutePath)
    return lintableExtensions.has(path.extname(entry.name)) ? [absolutePath] : []
  })
}

const files = [
  ...lintRoots.flatMap((directory) => collectSourceFiles(directory)),
  path.join(projectRoot, 'vite.config.ts'),
  path.join(projectRoot, 'playwright.config.ts'),
]
const executable = path.join(projectRoot, 'node_modules', '.bin', `oxlint${process.platform === 'win32' ? '.cmd' : ''}`)
const result = spawnSync(executable, files, {
  cwd: projectRoot,
  shell: process.platform === 'win32',
  stdio: 'inherit',
})

process.exit(result.status ?? 1)
