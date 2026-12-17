# Proposal

Implements Linear issue **CLA-5** (Add an update command to clare).

## Why

A project updates clare by running `npx clare-ai@latest init` again. Nothing about the name `init` says it updates, and if you leave out `@latest`, npx runs an installed copy when there is one, however old, so `init` puts back old skills and still reports success (checked 2026-12-17 with npm 11.20.0). Updating should have an obvious command.

## What Changes

- **Add `clare update`**, run as `npx clare-ai update`. It does what you'd otherwise do by hand with npm: get the latest `clare-ai` and put it wherever clare is already in use:
  - **The project's skills:** runs the latest version's `init`, when the project has clare's skills.
  - **The project's dependency:** runs `npm install clare-ai@latest`, when `package.json` lists `clare-ai` with an npm version. npm updates `package.json`, the lockfile and `node_modules` as it normally does.
  - **The global command:** runs `npm install -g clare-ai@latest`, when the clare that ran was installed globally.
- **npm only.** There's no support for pnpm, Yarn or Bun, and `update` doesn't check for them. A project that uses one should bump the dependency itself, because `update` would run npm there.
- **It says what it updated and to which version.** If there's nothing to update, it points to `npx clare-ai init` and exits 1. If npm fails, it passes on npm's reason and exits 1.
- **`init` doesn't change.**
- **Release as `0.4.0`.** Earlier versions don't have the command, so an older global clare needs `npm install -g clare-ai@latest` once first. Everyone else can start with `npx clare-ai@latest update`.

It uses `npm install clare-ai@latest` rather than `npm update` because `npm update` stays within the range in `package.json`: from `^0.3.0` it would never reach `0.4.0`. npm writes the new entry in its own default style, so a pinned `0.3.0` becomes `^0.4.0`.

Out of scope: other package managers, checking for updates automatically, choosing a version, and removing skills that a later version renames or drops.

## Capabilities

### New Capabilities

- `update`: what `clare update` updates, what it does when there's nothing to update or npm fails, and what it reports.

### Modified Capabilities

None.

## Impact

- `bin/clare.js`: the new command and its help text. It's the first clare command that runs npm and needs the network itself.
- Tests for `update` that use a stand-in for npm, so they never touch the real registry or the machine's global packages.
- `package.json` version goes to `0.4.0`. `README.md` gives `update` as the way to update.
- `edda/vision.md`: "What it ships as" says `clare update` is how a project updates, instead of rerunning `init`.

## Open questions

1. **Should it warn before replacing skills someone has edited?** Recommended: no, the same as `init`, which the README already says replaces edits.
