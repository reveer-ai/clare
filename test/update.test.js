import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bin = path.join(root, 'bin', 'clare.js');
const standIn = path.join(root, 'test', 'fixtures', 'npm');
const packagedSkill = path.join(root, 'skills', 'clare');

function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'clare-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

// Every file under dir, as relative path -> contents.
function snapshot(dir) {
  const files = {};
  for (const entry of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
    const full = path.join(entry.parentPath, entry.name);
    if (entry.isFile()) files[path.relative(dir, full)] = fs.readFileSync(full, 'utf8');
  }
  return files;
}

// A scratch setup: a project folder, a global npm root, and a log of npm calls.
function setup(t, { pkg, skills = false } = {}) {
  const base = scratch(t);
  const project = path.join(base, 'project');
  const globalRoot = path.join(base, 'global', 'node_modules');
  fs.mkdirSync(project);
  fs.mkdirSync(globalRoot, { recursive: true });
  if (pkg) fs.writeFileSync(path.join(project, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`);
  if (skills) {
    const installed = path.join(project, '.agents', 'skills', 'clare');
    fs.mkdirSync(installed, { recursive: true });
    fs.writeFileSync(path.join(installed, 'SKILL.md'), 'an old, edited copy\n');
  }
  return { base, project, globalRoot, log: path.join(base, 'npm.log') };
}

// Copy the package into the global root, as `npm install -g` would.
function installGlobally(s) {
  const copy = path.join(s.globalRoot, 'clare-ai');
  for (const part of ['bin', 'skills', 'package.json']) {
    fs.cpSync(path.join(root, part), path.join(copy, part), { recursive: true });
  }
  return path.join(copy, 'bin', 'clare.js');
}

function update(s, { latest = '0.4.0', fail = [], from = bin, args = ['update'], npmRoot = s.globalRoot } = {}) {
  const env = {
    ...process.env,
    PATH: `${standIn}${path.delimiter}${process.env.PATH}`,
    STAND_IN_NPM_LOG: s.log,
    STAND_IN_NPM_LATEST: latest,
    STAND_IN_NPM_ROOT: npmRoot,
    STAND_IN_NPM_FAIL: fail.join(','),
  };
  return spawnSync(process.execPath, [from, ...args], { cwd: s.project, env, encoding: 'utf8' });
}

// The npm calls made, as argument strings, leaving out `npm root -g`.
function calls(s) {
  if (!fs.existsSync(s.log)) return [];
  return fs
    .readFileSync(s.log, 'utf8')
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line).args.join(' '))
    .filter((line) => line !== 'root -g');
}

const readPkg = (s) => JSON.parse(fs.readFileSync(path.join(s.project, 'package.json'), 'utf8'));
const skillsMatchPackage = (s) =>
  assert.deepEqual(snapshot(path.join(s.project, '.agents', 'skills', 'clare')), snapshot(packagedSkill));
const skillsUnchanged = (s) =>
  assert.deepEqual(snapshot(path.join(s.project, '.agents', 'skills', 'clare')), { 'SKILL.md': 'an old, edited copy\n' });

// --- the stand-in itself ---

test('the stand-in npm answers view and logs its arguments when first on PATH', (t) => {
  const s = setup(t);
  const r = spawnSync('npm', ['view', 'clare-ai@latest', 'version'], {
    env: { ...process.env, PATH: `${standIn}${path.delimiter}${process.env.PATH}`, STAND_IN_NPM_LOG: s.log, STAND_IN_NPM_LATEST: '9.9.9' },
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), '9.9.9');
  assert.deepEqual(calls(s), ['view clare-ai@latest version']);
});

// --- arguments and help ---

test('--help lists update', (t) => {
  const s = setup(t);
  const r = update(s, { args: ['--help'] });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /^ {2}update {2,}/m);
});

test('update with an extra argument is an unknown command and writes nothing', (t) => {
  const s = setup(t, { skills: true });
  const before = snapshot(s.project);
  const r = update(s, { args: ['update', 'extra'] });
  assert.equal(r.status, 1);
  assert.ok(r.stderr.startsWith('Unknown command: update extra'), r.stderr);
  assert.deepEqual(snapshot(s.project), before);
  assert.deepEqual(calls(s), []);
});

// --- nothing to update ---

test('in an empty directory it refuses, names npx clare-ai init and asks npm for no version', (t) => {
  const s = setup(t);
  const r = update(s);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /npx clare-ai init/);
  assert.deepEqual(calls(s), []);
  assert.deepEqual(fs.readdirSync(s.project), []);
});

test('a package.json without clare-ai and no skills is nothing to update', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { other: '^1.0.0' } } });
  const r = update(s);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /npx clare-ai init/);
  assert.deepEqual(calls(s), []);
});

// --- one version, in order ---

test('all three copies update in order, to one version looked up once', (t) => {
  const s = setup(t, { pkg: { name: 'p', devDependencies: { 'clare-ai': '^0.3.0' } }, skills: true });
  const r = update(s, { from: installGlobally(s) });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(calls(s), [
    'view clare-ai@latest version',
    'install -g clare-ai@0.4.0',
    'install clare-ai@0.4.0 --no-save-exact --save-prefix=^',
    'exec --yes --package=clare-ai@0.4.0 -- clare init',
  ]);
  const lines = r.stdout.split('\n');
  const at = (pattern) => lines.findIndex((line) => pattern.test(line));
  assert.ok(at(/^Updating the global clare command to 0\.4\.0$/) >= 0, r.stdout);
  assert.ok(at(/^Updating the global clare command/) < at(/^Updating the project's clare-ai dependency to 0\.4\.0$/));
  assert.ok(at(/^Updating the project's clare-ai dependency/) < at(/^Updating the project's clare skills to 0\.4\.0$/));
  assert.equal(r.stdout.trimEnd().split('\n').at(-1), 'clare is on 0.4.0.');
});

// --- global command ---

test('run as a global install with nothing else present, it updates only the global command', (t) => {
  const s = setup(t);
  const r = update(s, { from: installGlobally(s) });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(calls(s), ['view clare-ai@latest version', 'install -g clare-ai@0.4.0']);
  assert.deepEqual(fs.readdirSync(s.project), []);
});

test('a global install is recognised when npm masks a UUID in its path as ***', (t) => {
  const s = setup(t);
  const uuid = '1fd3a4fa-1ced-5faa-8659-7d6a4b964572';
  s.globalRoot = path.join(s.base, uuid, 'node_modules');
  const r = update(s, { from: installGlobally(s), npmRoot: path.join(s.base, '***', 'node_modules') });
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(calls(s), ['view clare-ai@latest version', 'install -g clare-ai@0.4.0']);
});

test('a masked npm root that is another folder is not this clare', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s, { npmRoot: path.join(s.base, '***', 'node_modules') });
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!calls(s).some((call) => call.includes('-g')), calls(s).join('\n'));
});

test('run through npx, nothing is installed globally', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!calls(s).some((call) => call.includes('-g')), calls(s).join('\n'));
});

// --- the dependency ---

test('a dev dependency moves to the new version in the same section, with the lockfile', (t) => {
  const s = setup(t, { pkg: { name: 'p', devDependencies: { 'clare-ai': '^0.3.0' } } });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  const pkg = readPkg(s);
  assert.deepEqual(pkg.devDependencies, { 'clare-ai': '^0.4.0' });
  assert.equal(pkg.dependencies, undefined);
  const lock = JSON.parse(fs.readFileSync(path.join(s.project, 'package-lock.json'), 'utf8'));
  assert.equal(lock.packages['node_modules/clare-ai'].version, '0.4.0');
});

test('with the dependency but no skills, no skills are installed', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': '^0.3.0' } } });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(!calls(s).some((call) => call.startsWith('exec')));
  assert.equal(fs.existsSync(path.join(s.project, '.agents')), false);
});

test('without a dependency, no package.json or lockfile is created', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.existsSync(path.join(s.project, 'package.json')), false);
  assert.equal(fs.existsSync(path.join(s.project, 'package-lock.json')), false);
});

test('a package.json that does not list clare-ai is left unchanged', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { other: '^1.0.0' } }, skills: true });
  const before = fs.readFileSync(path.join(s.project, 'package.json'), 'utf8');
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(path.join(s.project, 'package.json'), 'utf8'), before);
  assert.equal(fs.existsSync(path.join(s.project, 'package-lock.json')), false);
});

for (const [from, to] of [['^0.3.0', '^0.4.0'], ['~0.3.0', '~0.4.0'], ['0.3.0', '0.4.0']]) {
  test(`a dependency of "${from}" becomes "${to}"`, (t) => {
    const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': from } } });
    const r = update(s);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readPkg(s).dependencies['clare-ai'], to);
  });
}

test('an optional dependency is updated too', (t) => {
  const s = setup(t, { pkg: { name: 'p', optionalDependencies: { 'clare-ai': '~0.3.0' } } });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(readPkg(s).optionalDependencies, { 'clare-ai': '~0.4.0' });
});

for (const spec of ['latest', '*', '>=0.3.0', 'file:../clare', 'github:reveer-ai/clare']) {
  test(`a dependency of "${spec}" is left alone with a message, and the skills still update`, (t) => {
    const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': spec } }, skills: true });
    const before = fs.readFileSync(path.join(s.project, 'package.json'), 'utf8');
    const r = update(s);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(fs.readFileSync(path.join(s.project, 'package.json'), 'utf8'), before);
    assert.equal(fs.existsSync(path.join(s.project, 'package-lock.json')), false);
    assert.match(r.stdout, /Leaving the project's clare-ai dependency as it is/);
    assert.ok(!calls(s).some((call) => call.startsWith('install')));
    skillsMatchPackage(s);
  });
}

test('a dependency left alone with nothing else to update asks npm for nothing', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': 'latest' } } });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Leaving the project's clare-ai dependency as it is/);
  assert.deepEqual(calls(s), []);
});

// --- the skills ---

test('an old or edited skill is replaced by the new version\'s init, with no question asked', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(calls(s), ['view clare-ai@latest version', 'exec --yes --package=clare-ai@0.4.0 -- clare init']);
  skillsMatchPackage(s);
});

test('a clare- skill folder counts as clare\'s skills', (t) => {
  const s = setup(t);
  fs.mkdirSync(path.join(s.project, '.agents', 'skills', 'clare-diagrams'), { recursive: true });
  const r = update(s);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(calls(s).some((call) => call.startsWith('exec')));
});

test('other skills alone are not clare\'s skills', (t) => {
  const s = setup(t);
  fs.mkdirSync(path.join(s.project, '.agents', 'skills', 'clarence'), { recursive: true });
  const r = update(s);
  assert.equal(r.status, 1);
  assert.deepEqual(calls(s), []);
});

// --- failures ---

test('when npm cannot say which version is latest, nothing changes and it exits 1', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': '^0.3.0' } }, skills: true });
  const before = snapshot(s.project);
  const r = update(s, { fail: ['view'] });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Nothing was updated/);
  assert.deepEqual(calls(s), ['view clare-ai@latest version']);
  assert.deepEqual(snapshot(s.project), before);
});

test('an answer from npm that is not a version changes nothing', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s, { latest: 'not a version' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /isn't a version/);
  assert.deepEqual(calls(s), ['view clare-ai@latest version']);
  skillsUnchanged(s);
});

test('a failed global install stops before the dependency and the skills', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': '^0.3.0' } }, skills: true });
  const before = snapshot(s.project);
  const r = update(s, { from: installGlobally(s), fail: ['global'] });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /failed while updating the global clare command\. Nothing was updated\./);
  assert.deepEqual(snapshot(s.project), before);
  assert.ok(!r.stdout.includes('clare is on'));
});

test('a failed dependency install names the step, what was done, and leaves the skills', (t) => {
  const s = setup(t, { pkg: { name: 'p', dependencies: { 'clare-ai': '^0.3.0' } }, skills: true });
  const r = update(s, { from: installGlobally(s), fail: ['install'] });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /failed while updating the project's clare-ai dependency\. Already updated: the global clare command\./);
  assert.ok(!calls(s).some((call) => call.startsWith('exec')));
  skillsUnchanged(s);
});

test('a failed skills step exits 1 and names it', (t) => {
  const s = setup(t, { skills: true });
  const r = update(s, { fail: ['exec'] });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /failed while updating the project's clare skills/);
  assert.ok(!r.stdout.includes('clare is on'));
});
