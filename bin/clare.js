#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const thisFile = fileURLToPath(import.meta.url);
const packageRoot = path.resolve(path.dirname(thisFile), '..');
const packagedSkills = path.join(packageRoot, 'skills');

const usage = `Usage: clare <command>

Commands:
  init         Install clare's skills into this project's .agents/skills/
               (and link them into .claude/skills/ if .claude/ exists)
  update       Update clare to the latest version on npm: this clare command
               if npm installed it globally, then this project's clare-ai
               dependency, then this project's clare skills

Options:
  --help       Show this help
  --version    Show the installed version
`;

function version() {
  return JSON.parse(fs.readFileSync(path.join(packageRoot, 'package.json'), 'utf8')).version;
}

function warn(message) {
  process.stderr.write(`warning: ${message}\n`);
}

// Point .claude/skills/<name> at the .agents/skills/<name> copy, so Claude Code
// finds the same files. Never fails the install: problems become warnings.
function linkForClaudeCode(cwd, name) {
  const linkDir = path.join(cwd, '.claude', 'skills');
  const linkPath = path.join(linkDir, name);
  const shown = path.join('.claude', 'skills', name);
  const target = path.join('..', '..', '.agents', 'skills', name);

  try {
    fs.mkdirSync(linkDir, { recursive: true });

    let existing = null;
    try {
      existing = fs.lstatSync(linkPath);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
    if (existing && !existing.isSymbolicLink()) {
      warn(`${shown} already exists and isn't a link, so it was left alone. Claude Code won't see clare's ${name} skill.`);
      return;
    }
    if (existing) fs.unlinkSync(linkPath);

    if (process.platform === 'win32') {
      // Junctions need no admin rights, but they must use an absolute target.
      fs.symlinkSync(path.resolve(linkDir, target), linkPath, 'junction');
    } else {
      fs.symlinkSync(target, linkPath, 'dir');
    }
    console.log(`linked     ${shown} -> ${target.split(path.sep).join('/')}`);
  } catch (error) {
    warn(`couldn't link ${shown} (${error.code ?? error.message}). The skill is installed in .agents/skills/, but Claude Code won't see it.`);
  }
}

function init(cwd) {
  const skillsDir = path.join(cwd, '.agents', 'skills');
  const names = fs
    .readdirSync(packagedSkills, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const useClaude = fs.existsSync(path.join(cwd, '.claude'));

  fs.mkdirSync(skillsDir, { recursive: true });
  for (const name of names) {
    const dest = path.join(skillsDir, name);
    const replacing = fs.existsSync(dest);
    // Replace clare's own folder outright; nothing else in .agents/skills/ is touched.
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(path.join(packagedSkills, name), dest, { recursive: true });
    console.log(`${replacing ? 'replaced ' : 'installed'}  ${path.join('.agents', 'skills', name)}`);

    if (useClaude) linkForClaudeCode(cwd, name);
  }
}

// --- update ---

const plainVersion = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

// Run npm from PATH with clare's environment. Its output passes through, except
// stdout when the caller needs to read it. Windows needs a shell to find npm.cmd.
function npm(args, { capture = false } = {}) {
  const options = { stdio: ['inherit', capture ? 'pipe' : 'inherit', 'inherit'], encoding: 'utf8' };
  const r =
    process.platform === 'win32'
      ? spawnSync(['npm', ...args.map((arg) => `"${arg}"`)].join(' '), { ...options, shell: true })
      : spawnSync('npm', args, options);
  return { ok: r.status === 0, stdout: (r.stdout ?? '').trim() };
}

// True when the running file is the copy npm installed globally.
function isGlobalInstall() {
  const root = npm(['root', '-g'], { capture: true });
  if (!root.ok || !root.stdout) return false;
  try {
    // npm prints *** in place of anything shaped like a secret, such as a UUID,
    // even inside a path. Let each *** stand for part of one path segment.
    const masked = root.stdout.includes('***');
    const globalCopy = path.join(masked ? root.stdout : fs.realpathSync(root.stdout), 'clare-ai') + path.sep;
    const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`^${globalCopy.split('***').map(escape).join('[^/\\\\]+')}`);
    return pattern.test(fs.realpathSync(thisFile));
  } catch {
    return false;
  }
}

// The clare-ai spec in ./package.json, or null if it doesn't list one.
function dependencySpec(cwd) {
  const pkgPath = path.join(cwd, 'package.json');
  if (!fs.existsSync(pkgPath)) return null;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  for (const section of ['dependencies', 'devDependencies', 'optionalDependencies']) {
    const spec = pkg[section]?.['clare-ai'];
    if (typeof spec === 'string') return spec;
  }
  return null;
}

// clare's skills are named clare or clare-<name>, whatever version installed them.
function hasClareSkills(cwd) {
  const skillsDir = path.join(cwd, '.agents', 'skills');
  if (!fs.existsSync(skillsDir)) return false;
  return fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .some((entry) => entry.isDirectory() && (entry.name === 'clare' || entry.name.startsWith('clare-')));
}

// npm flags that keep a dependency's range style, or null for any other spec.
function saveFlags(spec) {
  const match = spec.match(/^([~^]?)(.*)$/);
  if (!plainVersion.test(match[2])) return null;
  return match[1] === '' ? ['--save-exact'] : ['--no-save-exact', `--save-prefix=${match[1]}`];
}

function update(cwd) {
  let spec;
  try {
    spec = dependencySpec(cwd);
  } catch (error) {
    process.stderr.write(`clare update couldn't read package.json: ${error.message}\n`);
    return 1;
  }
  const global = isGlobalInstall();
  const skills = hasClareSkills(cwd);

  if (!global && spec === null && !skills) {
    process.stderr.write(
      "Nothing to update: this clare isn't installed globally, package.json doesn't list clare-ai, " +
        'and .agents/skills/ has no clare skills.\nTo install clare in this project, run: npx clare-ai init\n',
    );
    return 1;
  }

  const flags = spec === null ? null : saveFlags(spec);
  const leftAlone = `Leaving the project's clare-ai dependency as it is: "${spec}" isn't a plain version, so update it by hand if you want to.`;
  if (!global && !skills && flags === null) {
    console.log(leftAlone);
    return 0;
  }

  const latest = npm(['view', 'clare-ai@latest', 'version'], { capture: true });
  if (!latest.ok) {
    process.stderr.write("clare update couldn't get the latest version of clare-ai from npm. Nothing was updated.\n");
    return 1;
  }
  const v = latest.stdout;
  if (!plainVersion.test(v)) {
    process.stderr.write(`npm gave "${v}" as the latest version of clare-ai, which isn't a version. Nothing was updated.\n`);
    return 1;
  }

  // In order: global command, dependency, skills. The skills go last, so a
  // failure before them leaves them as they were.
  const steps = [];
  if (global) steps.push(['the global clare command', ['install', '-g', `clare-ai@${v}`]]);
  if (flags) steps.push(["the project's clare-ai dependency", ['install', `clare-ai@${v}`, ...flags]]);
  else if (spec !== null) steps.push([leftAlone, null]);
  if (skills) steps.push(["the project's clare skills", ['exec', '--yes', `--package=clare-ai@${v}`, '--', 'clare', 'init']]);

  const done = [];
  for (const [what, args] of steps) {
    if (args === null) {
      console.log(what);
      continue;
    }
    console.log(`Updating ${what} to ${v}`);
    if (!npm(args).ok) {
      const already = done.length ? `Already updated: ${done.join(', ')}.` : 'Nothing was updated.';
      process.stderr.write(`clare update failed while updating ${what}. ${already}\n`);
      return 1;
    }
    done.push(what);
  }
  console.log(`clare is on ${v}.`);
  return 0;
}

const args = process.argv.slice(2);

if (args.length === 1 && args[0] === '--help') {
  process.stdout.write(usage);
} else if (args.length === 1 && args[0] === '--version') {
  console.log(version());
} else if (args.length === 1 && args[0] === 'init') {
  init(process.cwd());
} else if (args.length === 1 && args[0] === 'update') {
  process.exitCode = update(process.cwd());
} else {
  if (args.length > 0) process.stderr.write(`Unknown command: ${args.join(' ')}\n\n`);
  process.stderr.write(usage);
  process.exitCode = 1;
}
