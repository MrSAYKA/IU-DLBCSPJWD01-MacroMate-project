// Starts the backend and the frontend together, with each line of output prefixed by
// [api] or [web]. Ctrl+C stops both.
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'

const apps = [
  { name: 'api', dir: 'backend', script: 'start:dev' },
  { name: 'web', dir: 'frontend', script: 'dev' },
]

for (const app of apps) {
  if (!existsSync(`${app.dir}/node_modules`)) {
    console.error(`${app.dir}/node_modules is missing. Run "npm run setup" first.`)
    process.exit(1)
  }
}

const children = apps.map((app) => {
  const child = spawn(`npm --prefix ${app.dir} run ${app.script}`, { shell: true })
  const print = (stream) => (data) => {
    for (const line of data.toString().split(/\r?\n/)) {
      if (line.trim()) stream.write(`[${app.name}] ${line}\n`)
    }
  }
  child.stdout.on('data', print(process.stdout))
  child.stderr.on('data', print(process.stderr))
  child.on('exit', (code) => {
    console.log(`[${app.name}] stopped${code ? ` (exit code ${code})` : ''}`)
    stopAll()
  })
  return child
})

let stopping = false
function stopAll() {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (child.exitCode !== null) continue
    // On Windows the npm process tree has to be ended with taskkill.
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/t', '/f'])
    else child.kill('SIGINT')
  }
}

process.on('SIGINT', stopAll)
process.on('SIGTERM', stopAll)
