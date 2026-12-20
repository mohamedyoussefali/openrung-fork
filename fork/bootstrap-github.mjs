#!/usr/bin/env node
/**
 * One-time GitHub bootstrap for the fork.
 *
 * Creates the public repository, pushes this branch with its full history, sets the five build
 * secrets the release workflow needs, and triggers the first release — in that order, with a check
 * after each step.
 *
 * It never prints, logs or echoes a secret: every value is read from a file and handed to `gh` on
 * stdin. The caller is responsible for deleting those files afterwards.
 *
 *   node fork/bootstrap-github.mjs \
 *     --token-file /tmp/gh-token \
 *     --keystore signing/openrung-release.keystore \
 *     --store-password-file /tmp/store-pass \
 *     --key-password-file /tmp/key-pass \
 *     --manifest-seed-file /tmp/manifest-seed \
 *     [--repo openrung-fork] [--owner <login>] [--no-release] [--dry-run]
 *
 * Requires the `gh` CLI on PATH. It authenticates from GH_TOKEN in the child environment only, so
 * nothing is written to ~/.config/gh and nothing ends up in the git remote URL.
 *
 * The repository must be PUBLIC: release assets in a private repository need authentication, and
 * the app fetches both the version file and the APK anonymously.
 */

import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { basename } from 'node:path';

function parseArgs(argv) {
  const args = {
    tokenFile: null,
    keystore: 'signing/openrung-release.keystore',
    storePasswordFile: null,
    keyPasswordFile: null,
    manifestSeedFile: null,
    repo: 'openrung-fork',
    owner: null,
    release: true,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const value = argv[i + 1];
    switch (flag) {
      case '--token-file':
        args.tokenFile = value;
        i += 1;
        break;
      case '--keystore':
        args.keystore = value;
        i += 1;
        break;
      case '--store-password-file':
        args.storePasswordFile = value;
        i += 1;
        break;
      case '--key-password-file':
        args.keyPasswordFile = value;
        i += 1;
        break;
      case '--manifest-seed-file':
        args.manifestSeedFile = value;
        i += 1;
        break;
      case '--repo':
        args.repo = value;
        i += 1;
        break;
      case '--owner':
        args.owner = value;
        i += 1;
        break;
      case '--no-release':
        args.release = false;
        break;
      case '--dry-run':
        args.dryRun = true;
        break;
      default:
        throw new Error(`unknown argument: ${flag}`);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

function fail(message) {
  console.error(`error: ${message}`);
  process.exit(1);
}

function readSecret(path, label) {
  if (path === null) {
    fail(`missing ${label} (see --help at the top of this file)`);
  }
  if (!existsSync(path)) {
    fail(`${label} file not found: ${path}`);
  }
  const mode = statSync(path).mode & 0o777;
  if (mode & 0o077) {
    console.warn(`warning: ${label} file ${path} is readable by others (mode ${mode.toString(8)})`);
  }
  const value = readFileSync(path, 'utf8').trim();
  if (value.length === 0) {
    fail(`${label} file is empty: ${path}`);
  }
  return value;
}

if (args.tokenFile === null) {
  fail('--token-file is required');
}
const token = readSecret(args.tokenFile, 'GitHub token');

// gh authenticates from the child environment only; nothing is persisted.
const childEnv = { ...process.env, GH_TOKEN: token, GH_PROMPT_DISABLED: '1' };

function gh(ghArgs, options = {}) {
  return execFileSync('gh', ghArgs, {
    env: childEnv,
    encoding: 'utf8',
    stdio: options.input === undefined ? ['ignore', 'pipe', 'pipe'] : ['pipe', 'pipe', 'pipe'],
    input: options.input,
  }).trim();
}

function run(label, fn) {
  if (args.dryRun) {
    console.log(`[dry-run] ${label}`);
    return null;
  }
  try {
    const result = fn();
    console.log(`ok: ${label}`);
    return result;
  } catch (error) {
    const stderr = error?.stderr?.toString?.().trim() ?? '';
    const stdout = error?.stdout?.toString?.().trim() ?? '';
    console.error(`failed: ${label}`);
    if (stdout.length > 0) {
      console.error(stdout.split('\n').slice(-6).join('\n'));
    }
    if (stderr.length > 0) {
      console.error(stderr.split('\n').slice(-6).join('\n'));
    }
    process.exit(1);
  }
}

// 1) Who are we?
const owner = args.owner ?? run('read the account', () => gh(['api', 'user', '--jq', '.login']));
const fullName = `${owner}/${args.repo}`;
console.log(`account: ${owner}`);
console.log(`repository: ${fullName}`);

// 2) Create the repository (public) if it does not exist.
let exists = false;
if (!args.dryRun) {
  try {
    gh(['repo', 'view', fullName, '--json', 'url']);
    exists = true;
  } catch {
    exists = false;
  }
}

if (exists) {
  console.log('repository already exists, skipping creation');
} else {
  // No --source/--remote/--push here: this checkout already has an `origin` (the upstream clone),
  // and gh refuses to add a second one. The remote is pointed at the new repo just below.
  run(`create the public repository ${fullName}`, () =>
    gh([
      'repo',
      'create',
      fullName,
      '--public',
      '--description',
      'OpenRung fork: password gate (Supabase) + forced update, built from openrung/openrung-mobile-app',
    ]),
  );
}

// 2b) Point `origin` at the new repo, keeping the upstream clone reachable as `upstream`.
const repoUrl = `https://github.com/${fullName}.git`;
try {
  const remotes = execFileSync('git', ['remote'], { encoding: 'utf8' })
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);
  if (remotes.includes('origin')) {
    const originUrl = execFileSync('git', ['remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
    if (!originUrl.includes(fullName)) {
      if (!remotes.includes('upstream')) {
        execFileSync('git', ['remote', 'rename', 'origin', 'upstream']);
        console.log('ok: existing origin kept as upstream');
      } else {
        execFileSync('git', ['remote', 'set-url', 'upstream', originUrl]);
      }
    }
  }
  const current = execFileSync('git', ['remote'], { encoding: 'utf8' }).split('\n').map(l => l.trim());
  if (current.includes('origin')) {
    execFileSync('git', ['remote', 'set-url', 'origin', repoUrl]);
  } else {
    execFileSync('git', ['remote', 'add', 'origin', repoUrl]);
  }
  console.log(`ok: origin -> ${repoUrl}`);
} catch (error) {
  console.error('failed: point origin at the new repository');
  console.error(error?.stderr?.toString?.().trim() ?? String(error));
  process.exit(1);
}

// 3) Push this branch and every tag. `--source . --push` above already pushed the first time;
// pushing again is a no-op and keeps a re-run correct when the repo already existed.
const branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim();
console.log(`branch: ${branch}`);
// Git authenticates from GH_TOKEN through an inline credential helper: the token never lands in
// the remote URL, .git/config, or a process argument.
const credentialArgs = [
  '-c',
  'credential.helper=',
  '-c',
  'credential.helper=!f() { echo "username=x-access-token"; echo "password=${GH_TOKEN}"; }; f',
];
const gitEnv = { ...childEnv, GIT_TERMINAL_PROMPT: '0' };

run(`push ${branch} to origin`, () =>
  execFileSync('git', [...credentialArgs, 'push', 'origin', `${branch}:${branch}`], {
    env: gitEnv,
    stdio: 'pipe',
  }),
);
run('push tags', () =>
  execFileSync('git', [...credentialArgs, 'push', 'origin', '--tags'], {
    env: gitEnv,
    stdio: 'pipe',
  }),
);

// 4) The five secrets the release workflow reads. Values go in on stdin, never argv.
const storePassword = readSecret(args.storePasswordFile, 'keystore password');
const keyPassword = readSecret(args.keyPasswordFile, 'key password');
const manifestSeed = readSecret(args.manifestSeedFile, 'update-manifest signing seed');
if (!existsSync(args.keystore)) {
  fail(`keystore not found: ${args.keystore}`);
}
const keystoreB64 = readFileSync(args.keystore).toString('base64');

const secrets = [
  ['OPENRUNG_FORK_STORE_BASE64', keystoreB64],
  ['OPENRUNG_FORK_STORE_PASSWORD', storePassword],
  ['OPENRUNG_FORK_KEY_ALIAS', 'openrung'],
  ['OPENRUNG_FORK_KEY_PASSWORD', keyPassword],
  ['OPENRUNG_FORK_MANIFEST_SEED_B64', manifestSeed],
];

for (const [name, value] of secrets) {
  run(`set secret ${name}`, () => gh(['secret', 'set', name, '--repo', fullName], { input: value }));
}

// 5) Trigger the release workflow.
if (args.release) {
  const workflow = run('list workflows', () =>
    gh(['workflow', 'list', '--repo', fullName, '--json', 'name,path,state']),
  );
  console.log(workflow);
  run('dispatch the release workflow', () =>
    gh(['workflow', 'run', 'release.yml', '--repo', fullName, '--ref', branch]),
  );
  run('show the queued run', () =>
    console.log(
      gh([
        'run',
        'list',
        '--repo',
        fullName,
        '--workflow',
        'release.yml',
        '--limit',
        '1',
        '--json',
        'databaseId,status,url,headBranch',
      ]),
    ),
  );
}

console.log('done');
console.log(`repository: https://github.com/${fullName}`);
console.log(`actions: https://github.com/${fullName}/actions`);
console.log(`releases: https://github.com/${fullName}/releases`);
console.log(`app manifest: https://github.com/${fullName}/releases/latest/download/openrung-fork-update.json`);
console.log(`app apk: https://github.com/${fullName}/releases/latest/download/openrung-fork.apk`);
console.log(`keystore used: ${basename(args.keystore)}`);
