# Design

## Context

See proposal.md for why and what. What the design builds on:

- **`bin/clare.js` is the whole command.** It answers `init`, `--help` and `--version`, imports only Node's built-in modules, and needs no network. `init` copies the skills from the package it runs from into `.agents/skills/`, and links them from `.claude/skills/` when `.claude/` exists. A link problem is a warning, and `init` still exits 0. The package publishes `bin/`, `skills/` and `README.md`.
- **The only skill is `clare`**, at `.agents/skills/clare/`. clare will split into more specific skills later (`edda/vision.md`, Scope).
- **How npm behaves** (checked 2026-12-17 and 2026-12-19 with npm 11.20.0):
  - `npx clare-ai` runs a copy installed globally or in the project, even an older one. `npx clare-ai@latest` always runs the latest.
  - `npm install clare-ai@<version>` keeps a dependency in its section, such as `devDependencies`, but rewrites its range to `^<version>`. With `--save-exact` it writes `<version>`, and with `--no-save-exact --save-prefix=~` it writes `~<version>`.
  - `npm exec --yes --package=clare-ai@<version> -- clare init` runs that version's `init`, using the project's copy when that copy is the version asked for.
  - npm prints `***` in place of anything shaped like a secret, such as a UUID, even inside a path, so `npm root -g` can print a masked path (seen 2026-12-19). There's no setting to turn this off.
- **CI runs on Linux only**, but `init` already supports Windows, so `update` should too.

## Goals / Non-Goals

**Goals:**
- After `clare update` succeeds, every copy it covers is on one version: the latest on npm when the command started.
- `init` stays the only code that installs skills, so whatever a later version's `init` does, `update` does too.
- No new dependency and no new file in the package.

**Non-Goals:**
- Updating global installs other than the one that ran, or a `package.json` anywhere but the current directory, such as a workspace root or a parent folder.
- Checking whether the skills or the dependency are already current before updating them.

## Decisions

### 1. One version, looked up once, after checking there's something to update

`update` first works out which copies are present (decision 2). If there are none, it refuses, as the proposal says, without contacting npm. Otherwise it runs `npm view clare-ai@latest version` and checks that the answer looks like a version. Every step then installs exactly that version, so a release that lands mid-run can't leave copies on different versions.

*Alternative:* pass `@latest` to each step. Rejected, because each step would look up `latest` again.

### 2. What counts as present, and how each copy is updated

| Copy | Present when | Updated with |
|---|---|---|
| The global command | The running `bin/clare.js`, with symlinks resolved, is inside `<npm root -g>/clare-ai`, where each `***` in npm's answer matches part of one path segment | `npm install -g clare-ai@<version>` |
| The project's dependency | The current directory's `package.json` lists `clare-ai` in `dependencies`, `devDependencies` or `optionalDependencies` | `npm install clare-ai@<version>`, keeping its style (decision 4) |
| The project's skills | `.agents/skills/` holds a folder named `clare` or starting with `clare-` | `npm exec --yes --package=clare-ai@<version> -- clare init` |

**clare's skills are named `clare` or `clare-<name>`.** That naming gives `update` a way to recognise clare's skills in a project, whatever a later version names them. It's recorded in `edda/vision.md` as a rule for future skills, and a test checks that every packaged skill follows it.

*Alternatives:*
- Look only for `.agents/skills/clare/`. Rejected, because it stops working once clare splits into more skills.
- Record which skills `init` installed in a file in the project. Rejected: it's more machinery, and a new file in every project, to answer a question the naming already answers.

### 3. Fixed order: global command, then dependency, then skills, stopping at the first failure

The skills go last. If a step before them fails, the skills stay as they were, and running `update` again finishes the job.

The skills are always installed by the new version's `init`, through `npm exec`, never by the running process. That holds even when the running process is already that version, so there's one way skills get installed. After the dependency step, the version asked for is the project's own copy, so `npm exec` downloads nothing.

Replacing the global install while it runs is safe. `bin/clare.js` is one file that's fully loaded before anything is installed, and the old process never installs skills itself.

*Alternative:* install the skills in-process when the running version is the latest. Rejected: it's a second way to install skills, to save one `npm exec`.

### 4. The dependency keeps its style

`0.3.0` becomes `0.4.0` (`--save-exact`). `~0.3.0` becomes `~0.4.0`, and `^0.3.0` becomes `^0.4.0` (`--no-save-exact --save-prefix=~` or `^`). The prefix is always passed, so a project's npm settings can't change it.

Any other spec is left alone: a tag such as `latest`, `*`, a range with operators, a URL, a git spec, `file:` or `workspace:`. `update` prints that it left it, and why, then goes on to the skills. If that dependency is the only copy present, `update` prints that and exits 0 without contacting npm, since there's nothing to install. Rewriting those would override a choice the project made deliberately.

A dependency already on the version is still installed. That leaves `package.json` unchanged and puts the lockfile back in step if it had drifted. Skipping it would mean reading the lockfile.

*Alternative:* plain `npm install clare-ai@<version>`. Rejected, because it quietly turns a pin into a `^` range.

### 5. Output: a line per step, npm's own output, then the version

Before each step, `update` prints one line to stdout naming the copy and the version, such as `Updating the project's clare-ai dependency to 0.4.0`. npm's output and `init`'s lines pass straight through, so progress and errors show as they happen. On success it ends with `clare is on 0.4.0.` and exits 0.

A failed step prints to stderr which step failed and what was already updated, then exits 1. npm's own message above it explains why, so clare doesn't repeat it. The output of `npm view` and `npm root -g` is captured, because `update` reads it.

*Alternative:* capture everything and print a summary. Rejected, because installs can be slow and npm's errors are what the user needs to see.

### 6. npm runs from `PATH`, with clare's environment

`update` runs npm as a child process. On Windows that needs a shell to find `npm.cmd`, with arguments quoted for it. The environment passes through unchanged, so the user's registry, proxy and cache settings apply. clare doesn't run `sudo`: if the global folder needs it, npm fails with `EACCES`, `update` stops before the skills, and npm's message says why.

### 7. All in `bin/clare.js`

The command is about 100 lines beside `init`, using only `node:child_process` and the modules already imported. The package's `files` and dependencies don't change.

*Alternative:* a separate module under `lib/`. Rejected, because `files` would need another entry and there's nothing to share yet.

### 8. Edited skills are replaced without asking

`update` installs through `init`, which replaces clare's skill folders, as the README already says. No warning is needed (owner, 2026-12-19).

### 9. Tests use a stand-in npm

`test/update.test.js` puts a small script named `npm` first on `PATH`, in `test/fixtures/npm/`, with an `npm.cmd` beside it for Windows. It logs its arguments and acts out each call:
- `view`: answers with a chosen version.
- `root -g`: answers with a temporary folder.
- `install`: writes the spec into `package.json` the way npm would.
- `exec`: runs this checkout's `bin/clare.js init`.

Tests cover:
- nothing to update, with npm never asked;
- each copy alone, and all three together;
- each range style, and a spec that's left alone;
- a failing `view`, and a failing install, which leaves the skills unchanged and exits 1;
- the order of the steps, and the same version in each;
- `update` with an extra argument.

No test reaches the real registry or the machine's global packages.

A test in `test/skills.test.js` checks the naming rule from decision 2.

Checking against real npm happens by hand, once `0.4.0` is out, by updating a scratch project and a global install to the next release.

### 10. Record and docs

- `README.md` gives `npx clare-ai update` as the way to update, says `clare update` works for a global install, and covers:
  - the order of the steps;
  - npm only;
  - the first update from a copy before `0.4.0`.
- `edda/vision.md` changes "What it ships as" from rerunning `init` to `clare update`, says what that updates, and adds the skill naming rule.
- The help text lists `update`, and `package.json` goes to `0.4.0`.

## Risks / Trade-offs

- [A project that uses another package manager lists `clare-ai`] → npm runs there, may add a `package-lock.json`, and leaves the project's lockfile out of date. The proposal accepts this, and the README says so.
- [An installed copy before `0.4.0` answers `Unknown command: update`] → The README gives `npx clare-ai@latest update`, and `npm install -g clare-ai@latest` for a global install.
- [Someone expects `npm update`'s behavior] → `update` can move a dependency beyond its range, which is the point of the command. The line before that step names the version.
- [`npm exec` can't run `clare` inside clare's own repository when the version asked for matches the checkout's (seen 2026-12-17)] → That repository has no clare skills, so `update` never reaches that step there.

## Migration Plan

Ships in `0.4.0` with the README change. Nothing to migrate. To go back to an earlier version, install it with npm and run its `init`.
