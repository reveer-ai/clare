# Proposal

Implements Linear issue **CLA-6** (Add the brief layer).

## Why

Before an agent starts on something, it and its user need to agree on the problem and on what should be different afterwards. Today that takes a templated Markdown document. It's long, it can't show anything, and it has to be written even when something clearer already exists, such as a draft of the thing itself.

The brief replaces that document. It's the first layer of clare's spec-driven workflow: brief, specs, design, implementation (owner, 2026-12-23).

## What Changes

- **A new skill, `clare-brief`,** captures the problem and the new behavior wanted, as efficiently and effectively as possible. It stops there: the full contract belongs in the specs, and how to build it belongs in the design.
- **The agent chooses the form.** It could be a few lines, a mockup to click through, a mock terminal session or an example of the end result. The skill has no template and gives no rule for which form suits which work.
- **A brief is one self-contained HTML page,** under the same rules as a view. What it says is there as text in the HTML, because the reader may be another agent.
- **A draft can do the brief's job.** When the work starts from a draft, such as a skill's text, the page links to it and adds only what the draft can't say, usually the problem in a line or two.
- **It shows what the agent assumed.** Anything the user didn't say and the agent filled in is marked, since that's where the two are most likely to disagree.
- **It's revised until the user agrees with it.** The agent updates the same page. How approval works is out of scope and left to the project.
- **It works for anything delegated to an agent,** in a repository or not: a code change, a tax return.
- Release as `0.5.0`.

`clare` and `clare-brief` differ in what they're for. `clare` explains something that exists, so the user understands it. `clare-brief` states something that doesn't exist yet, so the user can correct it, and later layers build on it.

## To decide

1. **Where does the brief live?** The later layers go in the same place.
   - **`clare/work/<slug>/brief.html` (recommended).** Each piece of work gets a folder, apart from the views in `clare/`. The folder stays where it is when the work is done, so there's no archive step.
   - `clare/<slug>/brief.html`. A shorter path, but work and views mix in one folder.
   - Outside the project, such as in the issue tracker. Nothing is added to the repository, but the brief is separated from the work, and clare would depend on other tools.
2. **How does a project ask for what it always needs,** such as a security impact or a cost?
   - **In its own agent instructions, as questions every brief must answer (recommended).** The agent answers them wherever they fit on the page. There's nothing new to configure.
   - In a file of clare's own. Easier to find, but it's one more thing to set up, and it tends to turn into a template.
3. **When does the skill run?**
   - **When the user asks for it (recommended),** by name or by asking to propose or scope a piece of work. Running by itself at the start of any work is left to CLA-10, once the other layers exist.
   - Whenever work is delegated. Every piece of work gets a brief, but so does a one-line fix.

## Capabilities

### New Capabilities

- `brief`: how clare states the problem and the behavior wanted: what a brief covers and leaves out, what the page must be, using a draft, marking assumptions, where it's written, and revising it with the user.

### Modified Capabilities

None. `clare init` and `clare update` already handle every skill in the package named `clare-<name>`.

## Impact

- New: `skills/clare-brief/SKILL.md`, in plain Markdown with nothing assistant-specific, and tests that it ships and installs.
- `package.json` version goes to `0.5.0`, and its description and `README.md` cover the new skill.
- `edda/vision.md` records the workflow and its layers. That's in this PR from the start, because the direction is already decided.
- clare's own repository keeps using OpenSpec. Moving off it is a separate decision.
