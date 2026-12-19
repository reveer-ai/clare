# Tasks

## 1. A stand-in npm for tests

- [ ] 1.1 Add `test/fixtures/npm/npm`, a Node script, and `npm.cmd` beside it for Windows, as design.md decision 9 describes. It logs each call's arguments to a file the test chooses, answers `view` and `root -g` from environment variables, writes the requested spec into `package.json` for `install` (exact, `^` or `~` from `--save-exact` or `--save-prefix`), runs this checkout's `bin/clare.js init` for `exec`, and fails any call a test marks as failing. Verify with a first test in `test/update.test.js` that it answers `view` and logs its arguments when it's first on `PATH`

## 2. The command

- [ ] 2.1 In `bin/clare.js`, add `update` to the usage and dispatch, with `update` plus anything else falling through to the unknown-command path. Add the npm runner from decision 6 (from `PATH`, environment passed through, a shell and quoted arguments on Windows, output captured or passed through). Verify with tests for `clare --help` listing `update` and for `clare update extra` (spec: Takes no arguments)
- [ ] 2.2 Work out which copies are present (decision 2): the global command (the running file inside `<npm root -g>/clare-ai`), the dependency (`dependencies`, `devDependencies` or `optionalDependencies` in `./package.json`) and the skills (a `clare` or `clare-` folder in `.agents/skills/`). With none, refuse before asking npm for anything else. Verify with the spec's "An empty directory" scenario, checking the stand-in's log shows no `view`
- [ ] 2.3 Look up the latest version once with `npm view clare-ai@latest version`, reject an answer that isn't a version, and run the steps in order (global command, then dependency, then skills), each with its line before it, stopping at the first failure with the step and what was already updated on stderr. End with `clare is on <version>.` Verify with tests for each requirement in `specs/update`: one version throughout, each copy alone and all three together in order, npm unreachable, the global install failing and the dependency failing (skills unchanged, exit 1), and a successful update's output
- [ ] 2.4 Keep the dependency's range style and leave any other spec alone (decision 4). Verify with tests for `^`, `~` and an exact version, a `devDependencies` entry staying in its section, and a `latest` tag that's left with a message while the skills are still updated
- [ ] 2.5 Run `npm test` and verify every test passes, the existing `init` tests included

## 3. Skill naming rule

- [ ] 3.1 In `test/skills.test.js`, check that every packaged skill is named `clare` or starts with `clare-`. Verify the test passes, and fails if a skill folder is temporarily renamed to break the rule

## 4. Release and docs

- [ ] 4.1 Set `version` to `0.4.0` in `package.json` and verify `node bin/clare.js --version` prints `0.4.0`
- [ ] 4.2 Rewrite the update section of `README.md` (decision 10): `npx clare-ai update`, the fact that `clare update` works for a global install, what it updates and in what order, npm only, and the first update from a copy before `0.4.0`. Drop the `npx clare-ai@latest init` instruction. Verify each claim against `specs/update`

## 5. Project record

- [ ] 5.1 In `edda/vision.md`, "What it ships as": replace "Running it again (`npx clare-ai@latest init`) is how a project updates" with `clare update` and what it updates, record that it uses npm only (owner, 2026-12-17, CLA-5), and add the rule that every clare skill is named `clare` or `clare-<name>`. Verify nothing there restates the spec's detail, and that `edda/index.md` still describes `vision.md` accurately

## 6. Try it with real npm

- [ ] 6.1 Pack the package (`npm pack`). In a scratch npm prefix (`npm_config_prefix`), so the machine's global packages are untouched, install the tarball globally. Then run `clare update` in a scratch project that lists `"clare-ai": "~0.3.0"` in `devDependencies` and has clare's skills. The real `latest` is still `0.3.0`, so this moves everything to `0.3.0`, which exercises every real npm call. Verify the global prefix holds `0.3.0`, `devDependencies` lists `"~0.3.0"` with a matching lockfile, `.agents/skills/clare/` matches `0.3.0`'s skill, and the output ends with `clare is on 0.3.0.` Note the results in the PR

## Workflow follow-up

- After the owner approves the PR: `openspec archive cla-5-add-an-update-command-to-clare` on the branch, commit, push, then squash-merge. Merging releases `0.4.0`.
- After the next release after `0.4.0`, update a scratch project and a global install from `0.4.0` with `clare update`, to check a real update end to end.
