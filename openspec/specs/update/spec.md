# update Specification

## Purpose

How `clare update` brings clare up to date wherever a project or machine already uses it: the global `clare` command, the project's `clare-ai` dependency and the project's clare skills, all on the latest version on npm.

## Requirements

### Requirement: Installs one version, the latest on npm
`clare update` SHALL ask npm once which version its `latest` tag names, and install exactly that version in every place it updates. It SHALL use npm, and no other package manager, for every step. It SHALL work on the current directory.

#### Scenario: One version throughout
- **GIVEN** npm's `latest` for `clare-ai` is `0.4.0` when `clare update` starts
- **WHEN** it runs in a project with a `clare-ai` dependency and clare skills
- **THEN** every install it makes is of `clare-ai@0.4.0`, and npm is asked for the latest version only once

### Requirement: Updates a global clare command that ran it
When the `clare` that runs `update` is the package npm installed globally, `clare update` SHALL install the new version globally. Otherwise it SHALL install nothing globally.

#### Scenario: Run as a global install
- **GIVEN** the running `clare` is inside npm's global `clare-ai` folder
- **WHEN** someone runs `clare update`
- **THEN** npm installs the new version of `clare-ai` globally

#### Scenario: Run through npx
- **GIVEN** the running `clare` is a copy npx fetched, and `clare-ai` isn't installed globally
- **WHEN** someone runs `npx clare-ai update`
- **THEN** nothing is installed globally

### Requirement: Updates the project's dependency
When the current directory's `package.json` lists `clare-ai` in `dependencies`, `devDependencies` or `optionalDependencies`, `clare update` SHALL move it to the new version with npm, updating `package.json` and npm's lockfile, and keep it in the same section.

#### Scenario: A dev dependency
- **GIVEN** `package.json` lists `"clare-ai": "^0.3.0"` in `devDependencies`, and the new version is `0.4.0`
- **WHEN** someone runs `clare update`
- **THEN** `devDependencies` lists `"clare-ai": "^0.4.0"`, no other section lists `clare-ai`, and the lockfile has `0.4.0`

#### Scenario: No dependency
- **GIVEN** the current directory has no `package.json`, or one that doesn't list `clare-ai`
- **WHEN** someone runs `clare update` in a project with clare skills
- **THEN** no `package.json` or lockfile is created or changed

### Requirement: The dependency keeps its range style
A dependency that is a plain version, alone or after `^` or `~`, SHALL keep that form with the new version.

#### Scenario: A tilde range
- **GIVEN** `package.json` lists `"clare-ai": "~0.3.0"`, and the new version is `0.4.0`
- **WHEN** someone runs `clare update`
- **THEN** it lists `"clare-ai": "~0.4.0"`

#### Scenario: An exact version
- **GIVEN** `package.json` lists `"clare-ai": "0.3.0"`, and the new version is `0.4.0`
- **WHEN** someone runs `clare update`
- **THEN** it lists `"clare-ai": "0.4.0"`

### Requirement: Leaves any other dependency spec alone
When the dependency's spec isn't a plain version, alone or after `^` or `~`, `clare update` SHALL leave `package.json` and the lockfile unchanged, say on stdout that it left the dependency and that it can be updated by hand, and go on with the other steps.

#### Scenario: A tag
- **GIVEN** `package.json` lists `"clare-ai": "latest"`, and the project has clare skills
- **WHEN** someone runs `clare update`
- **THEN** `package.json` is unchanged, stdout says the dependency was left as it is, and the project's skills are still updated

### Requirement: Updates the project's skills with the new version's init
When the current directory's `.agents/skills/` holds a folder named `clare` or starting with `clare-`, `clare update` SHALL run the new version's `clare init` there, after the global command and the dependency. Without such a folder it SHALL install no skills.

#### Scenario: Skills installed
- **GIVEN** `.agents/skills/clare/` holds an older or edited copy of the skill
- **WHEN** someone runs `clare update`
- **THEN** the project's clare skills match the new version's, as its `clare init` installs them, with no question asked

#### Scenario: No skills
- **GIVEN** `.agents/skills/` holds no `clare` or `clare-` folder, and `package.json` lists `clare-ai`
- **WHEN** someone runs `clare update`
- **THEN** the dependency is updated, and no skills are installed

### Requirement: clare's skills are named clare or clare-<name>
Every skill the package ships SHALL be named `clare` or start with `clare-`, so that `update` recognises clare's skills in a project.

#### Scenario: Packaged skills
- **WHEN** the package's skills are listed
- **THEN** each one's name is `clare` or starts with `clare-`

### Requirement: Refuses when there's nothing to update
When the running `clare` isn't a global install, `package.json` doesn't list `clare-ai` and the project has no clare skills, `clare update` SHALL say so on stderr, point to `npx clare-ai init`, and exit 1. It SHALL change nothing and not contact the registry.

#### Scenario: An empty directory
- **GIVEN** a directory with no `package.json` and no `.agents/`, and `clare` run through npx
- **WHEN** someone runs `clare update` there
- **THEN** stderr names `npx clare-ai init`, the exit code is 1, npm isn't asked for the latest version, and the directory is unchanged

### Requirement: Stops at a failed step
When npm can't say which version is latest, `clare update` SHALL change nothing and exit 1. When a later npm step fails, it SHALL stop, name on stderr the step that failed and what it had already updated, leave the project's skills as they were, and exit 1.

#### Scenario: npm can't be reached
- **WHEN** someone runs `clare update` in a project with clare skills, and npm fails to say which version is latest
- **THEN** the exit code is 1, and nothing is installed or changed

#### Scenario: The global install fails
- **GIVEN** the running `clare` is a global install, and the project lists `clare-ai` and has clare skills
- **WHEN** someone runs `clare update` and npm fails to install globally
- **THEN** the exit code is 1, stderr names the global step and says nothing was updated, and `package.json` and the skills are unchanged

#### Scenario: The dependency fails to install
- **GIVEN** the project lists `clare-ai` and has clare skills
- **WHEN** someone runs `clare update` and npm fails to install the dependency
- **THEN** the exit code is 1, stderr names the dependency step, and the project's skills are unchanged

### Requirement: Reports each step and the version
`clare update` SHALL print to stdout a line before each step, naming what it updates and the new version, and pass npm's own output through. When every step succeeds, it SHALL end with `clare is on <version>.` and exit 0.

#### Scenario: A successful update
- **GIVEN** the project lists `clare-ai` and has clare skills, and the new version is `0.4.0`
- **WHEN** someone runs `clare update`
- **THEN** stdout has a line naming the dependency and `0.4.0`, then a line naming the skills and `0.4.0`, and ends with `clare is on 0.4.0.`, and the exit code is 0

### Requirement: Takes no arguments
`clare update` followed by anything else SHALL be treated as an unknown command: it prints usage, writes no files and exits 1. `clare --help` SHALL list `update`.

#### Scenario: Extra argument
- **WHEN** someone runs `clare update extra`
- **THEN** stderr starts with `Unknown command: update extra`, nothing is written, and the exit code is 1

#### Scenario: Help
- **WHEN** someone runs `clare --help`
- **THEN** the usage lists `update`
