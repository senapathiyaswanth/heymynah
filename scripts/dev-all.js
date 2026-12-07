#!/usr/bin/env node
/**
 * One command to run the whole app in development.
 *
 *   bun run dev:all      (or: npm run dev:all)
 *
 * Starts the Python engine (FastAPI, port 17493), waits until it answers its
 * health check, then starts the web app (Vite, port 5173). The web app is
 * configured to talk to the local engine, so the two are linked and run
 * together. Stopping this command (Ctrl+C) stops both.
 *
 * No `just`, no manual venv activation — it finds the project's virtualenv
 * itself. If an engine is already running on 17493 it reuses it instead of
 * starting a second one.
 */

const { spawn } = require('node:child_process');
const path = require('node:path');
const fs = require('node:fs');

const ROOT = path.resolve(__dirname, '..');
const ENGINE_PORT = Number(process.env.HEYMYNAH_PORT || 17493);
const WEB_PORT = Number(process.env.HEYMYNAH_WEB_PORT || 5173);
const ENGINE_URL = `http://127.0.0.1:${ENGINE_PORT}`;
const isWindows = process.platform === 'win32';

const children = [];
let shuttingDown = false;

function log(tag, color, line) {
  const colors = { backend: '\x1b[36m', web: '\x1b[32m', dev: '\x1b[35m' };
  const reset = '\x1b[0m';
  for (const l of String(line).split(/\r?\n/)) {
    if (l.trim()) process.stdout.write(`${colors[color] || ''}[${tag}]${reset} ${l}\n`);
  }
}

/** Absolute path to the project virtualenv's Python, or null if absent. */
function venvPython() {
  const candidates = isWindows
    ? ['backend/venv/Scripts/python.exe', 'backend/venv-cpu/Scripts/python.exe']
    : ['backend/venv/bin/python', 'backend/venv-cpu/bin/python'];
  for (const rel of candidates) {
    const p = path.join(ROOT, rel);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function engineHealthy() {
  try {
    const res = await fetch(`${ENGINE_URL}/health`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

async function waitForEngine(timeoutMs = 90000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await engineHealthy()) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

function run(tag, color, command, args, opts = {}) {
  const child = spawn(command, args, {
    cwd: opts.cwd || ROOT,
    env: { ...process.env, ...opts.env },
    shell: false,
    // Own process group on POSIX so we can kill the reloader's children too.
    detached: !isWindows,
  });
  children.push(child);
  child.stdout?.on('data', (d) => log(tag, color, d.toString()));
  child.stderr?.on('data', (d) => log(tag, color, d.toString()));
  child.on('error', (err) => {
    if (shuttingDown) return;
    log('dev', 'dev', `Could not start ${tag}: ${err.message}`);
    shutdown(1);
  });
  child.on('exit', (code) => {
    if (!shuttingDown) {
      log('dev', 'dev', `${tag} exited (code ${code ?? 'null'}); shutting everything down.`);
      shutdown(code || 0);
    }
  });
  return child;
}

function shutdown(code = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (child.exitCode !== null) continue;
    try {
      if (isWindows) {
        spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      } else {
        process.kill(-child.pid, 'SIGTERM');
      }
    } catch {
      // already gone
    }
  }
  setTimeout(() => process.exit(code), 500);
}

for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => shutdown(0));

async function main() {
  log('dev', 'dev', 'Starting HeyMynah (engine + web app)…');

  if (await engineHealthy()) {
    log('dev', 'dev', `Engine already running on ${ENGINE_URL}; reusing it.`);
  } else {
    const py = venvPython();
    if (!py) {
      log('dev', 'dev', 'No virtualenv found. Run `just setup` (or create backend/venv) first.');
      process.exit(1);
    }
    log('backend', 'backend', `Starting engine with ${path.relative(ROOT, py)} …`);
    run('backend', 'backend', py, [
      '-m',
      'uvicorn',
      'backend.main:app',
      '--reload',
      '--port',
      String(ENGINE_PORT),
    ]);

    log('dev', 'dev', 'Waiting for the engine to answer its health check…');
    if (!(await waitForEngine())) {
      log('dev', 'dev', 'Engine did not come up in time; stopping.');
      shutdown(1);
      return;
    }
    log('dev', 'dev', `Engine is up on ${ENGINE_URL}.`);
  }

  // Spawn the project's own Vite binary directly, so this works without bun
  // on PATH and without a shell (clean process-group shutdown).
  const viteBin = path.join(ROOT, 'web', 'node_modules', '.bin', isWindows ? 'vite.exe' : 'vite');
  if (!fs.existsSync(viteBin)) {
    log('dev', 'dev', 'Web dependencies are missing. Run `bun install` first.');
    shutdown(1);
    return;
  }
  log('web', 'web', `Starting web app on http://localhost:${WEB_PORT} …`);
  run('web', 'web', viteBin, ['--port', String(WEB_PORT)], {
    cwd: path.join(ROOT, 'web'),
  });

  log('dev', 'dev', `Open http://localhost:${WEB_PORT} — it connects to the engine automatically.`);
}

main().catch((err) => {
  log('dev', 'dev', `Failed to start: ${err?.message || err}`);
  shutdown(1);
});
