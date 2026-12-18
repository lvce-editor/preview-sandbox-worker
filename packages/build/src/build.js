import { execa } from 'execa'
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { bundleJs } from './bundleJs.js'
import { writeBundledDependenciesSbom } from './bundledDependencies.ts'
import { root } from './root.js'

const dist = join(root, '.tmp', 'dist')

const readJson = async (path) => {
  const content = await readFile(path, 'utf8')
  return JSON.parse(content)
}

const writeJson = async (path, json) => {
  await writeFile(path, JSON.stringify(json, null, 2) + '\n')
}

const getGitTagFromGit = async () => {
  const { stdout, stderr, exitCode } = await execa('git', ['describe', '--exact-match', '--tags'], {
    reject: false,
  })
  if (exitCode) {
    if (exitCode === 128 && stderr.startsWith('fatal: no tag exactly matches')) {
      return '0.0.0-dev'
    }
    return '0.0.0-dev'
  }
  if (stdout.startsWith('v')) {
    return stdout.slice(1)
  }
  return stdout
}

const getVersion = async () => {
  const { env } = process
  const { RG_VERSION, GIT_TAG } = env
  if (RG_VERSION) {
    if (RG_VERSION.startsWith('v')) {
      return RG_VERSION.slice(1)
    }
    return RG_VERSION
  }
  if (GIT_TAG) {
    if (GIT_TAG.startsWith('v')) {
      return GIT_TAG.slice(1)
    }
    return GIT_TAG
  }
  return getGitTagFromGit()
}

await rm(dist, { recursive: true, force: true })
await mkdir(dist, { recursive: true })

const bundledModuleIds = await bundleJs()

const version = await getVersion()

const packageJson = await readJson(join(root, 'packages', 'preview-sandbox-worker', 'package.json'))

delete packageJson.scripts
delete packageJson.devDependencies
delete packageJson.prettier
delete packageJson.jest
delete packageJson.xo
delete packageJson.directories
delete packageJson.nodemonConfig
packageJson.version = version
packageJson.main = 'dist/previewSandBoxWorkerMain.js'

await writeJson(join(dist, 'package.json'), packageJson)
await writeBundledDependenciesSbom({
  moduleIds: bundledModuleIds,
  name: packageJson.name,
  version,
  outFile: join(dist, 'dist', 'bundled-dependencies.cdx.json'),
})

await cp(join(root, 'README.md'), join(dist, 'README.md'))
await cp(join(root, 'LICENSE'), join(dist, 'LICENSE'))
await cp(join(root, 'packages', 'preview-sandbox-worker', 'settings.json'), join(dist, 'settings.json'))

// The runtime's configured worker URL takes precedence over the renderer's
// fallback URL. Install the candidate at that URL for server-based tests.
const staticRoot = join(root, 'node_modules', '@lvce-editor', 'static-server', 'static')
const runtimeHash = (await readdir(staticRoot)).find((name) => /^[a-f0-9]{7,40}$/.test(name))
if (!runtimeHash) {
  throw new Error('Static runtime commit directory not found')
}
await cp(join(dist, 'dist'), join(staticRoot, runtimeHash, 'packages', 'preview-sandbox-worker', 'dist'), { recursive: true })
