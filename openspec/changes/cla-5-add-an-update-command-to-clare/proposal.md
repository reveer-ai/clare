# Proposal

Implements Linear issue **CLA-5** (Add an update command to clare).

## Why

A project updates clare by running `npx clare-ai@latest init` again. Nothing about the name `init` says it updates, and if you leave out `@latest`, npx runs an installed copy when there is one, however old, so `init` puts back old skills and still reports success (checked 2026-12-17 with npm 11.20.0). Updating should have an obvious command.

## What Changes

- **Add `clare update`**, run as `npx clare-ai update`. It updates clare to the latest version on npm wherever clare is already in use, in this order:
  1. **The global command**, when the clare that ran was installed with `npm install -g`.
  2. **The project's dependency**, when the project's `package.json` lists `clare-ai`. npm updates `package.json`, its lockfile and `node_modules`.
  3. **The project's skills**, when the project has them, by running the new version's `init`.
- **Every step installs the same version.** It asks npm for the latest version once, then installs exactly that version everywhere.
- **The dependency keeps its style.** A pinned version stays pinned, and a `^` or `~` range keeps its prefix: `~0.3.0` becomes `~0.4.0`. Any other spec, such as a tag, a URL or a local path, is left as it is, and `update` says so and carries on.
- **It stops at the first failure.** It names the step that failed and what it had already updated, and exits 1. The skills come last, so they stay as they were, and running `update` again finishes the job.
- **With nothing to update, it says so** before contacting npm, points to `npx clare-ai init`, and exits 1.
- **It reports as it goes:** a line before each step, npm's own output, and finally `clare is on <version>.`
- **npm only.** It doesn't support or detect pnpm, Yarn or Bun. In a project that uses one of them and lists `clare-ai`, npm may add a `package-lock.json` and leave the project's own lockfile out of date.
- **It installs a version number rather than running `npm update`**, because `npm update` stays within the range in `package.json`: from `^0.3.0` it would never reach `0.4.0`.
- **`init` doesn't change.**
- **Release as `0.4.0`.** Copies from before this release don't have the command. If one is installed, `npx clare-ai update` runs it, so the first update is `npx clare-ai@latest update`. That updates the project, but not an older global install, which needs `npm install -g clare-ai@latest` once.

Out of scope: other package managers, checking for updates automatically, choosing a version, and removing skills that a later version renames or drops.

## Capabilities

### New Capabilities

- `update`: what `clare update` updates, which version it installs, what it does when there's nothing to update or a step fails, and what it reports.

### Modified Capabilities

None.

## Impact

- `bin/clare.js`: the new command and its help text. It's the first clare command that runs npm and needs the network itself.
- Tests for `update` that use a stand-in for npm, so they never touch the real registry or the machine's global packages.
- `package.json` version goes to `0.4.0`. `README.md` gives `npx clare-ai update` as the way to update.
- `edda/vision.md`: "What it ships as" says `clare update` is how clare is updated, and what it updates.

## Decided

- **It updates a global install when that's the clare that ran** (owner, 2026-12-17).
- **It bumps a `clare-ai` dependency** in `package.json` and the lockfile (owner, 2026-12-17).
- **npm only, and a small change** (owner, 2026-12-17).
- **The dependency keeps its style, and the skills are updated last, after the other steps succeed** (owner, 2026-12-19).

## Open questions

1. **Should it warn before replacing skills someone has edited?** Recommended: no, the same as `init`, which the README already says replaces edits. The design assumes this.
