import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const env = process.env
const sdk = env.ANDROID_HOME || env.ANDROID_SDK_ROOT || join(env.LOCALAPPDATA, 'Android/Sdk')
const tools = join(sdk, 'build-tools', env.BUILD_TOOLS || '36.0.0')
const jar = join(sdk, 'platforms/android-34/android.jar')
if (!env.FOLIO_URL) throw new Error('Set FOLIO_URL to your deployed HTTPS address')
const origin = new URL(env.FOLIO_URL)
if (origin.protocol !== 'https:') throw new Error('Use an HTTPS origin')
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: 'inherit' })
const tool = (name) => join(tools, name + (process.platform === 'win32' ? '.exe' : ''))
for (const dir of ['assets', 'classes', 'dex']) mkdirSync('build/' + dir, { recursive: true })
copyFileSync('../dist/index.html', 'build/assets/index.html')
writeFileSync(
  'build/MainActivity.java',
  readFileSync('MainActivity.java', 'utf8').replace('FOLIO_ORIGIN', origin.origin),
)
run(tool('aapt2'), 'compile', '--dir', 'res', '-o', 'build/resources.zip')
run(
  tool('aapt2'),
  'link',
  '-I',
  jar,
  '--manifest',
  'AndroidManifest.xml',
  '-A',
  'build/assets',
  '-o',
  'build/unsigned.apk',
  'build/resources.zip',
)
run('javac', '--release', '8', '-classpath', jar, '-d', 'build/classes', 'build/MainActivity.java')
run('jar', 'cf', 'build/classes.jar', '-C', 'build/classes', '.')
run(
  'java',
  '-cp',
  join(tools, 'lib/d8.jar'),
  'com.android.tools.r8.D8',
  '--min-api',
  '26',
  '--lib',
  jar,
  '--output',
  'build/dex',
  'build/classes.jar',
)
run('jar', 'uf', 'build/unsigned.apk', '-C', 'build/dex', 'classes.dex')
run(tool('zipalign'), '-f', '-p', '4', 'build/unsigned.apk', 'build/aligned.apk')
const key = resolve(env.FOLIO_KEYSTORE || 'local.release.jks')
if (!existsSync(key)) {
  const password = randomBytes(32).toString('hex')
  writeFileSync(key + '.password', password, { flag: 'wx', mode: 0o600 })
  env.KEY_PASS = password
  run(
    'keytool',
    '-genkeypair',
    '-keystore',
    key,
    '-storepass:env',
    'KEY_PASS',
    '-keypass:env',
    'KEY_PASS',
    '-alias',
    'folio',
    '-dname',
    'CN=Folio',
    '-keyalg',
    'RSA',
    '-keysize',
    '3072',
    '-validity',
    '10000',
  )
}
env.KEY_PASS = env.KEY_PASS || readFileSync(key + '.password', 'utf8').trim()
const sign = (...args) => run('java', '-jar', join(tools, 'lib/apksigner.jar'), ...args)
sign('sign', '--ks', key, '--ks-pass', 'env:KEY_PASS', '--out', 'build/Folio.apk', 'build/aligned.apk')
sign('verify', '--verbose', 'build/Folio.apk')
