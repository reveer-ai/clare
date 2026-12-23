# What clare is

Stated by the project owner on 2026-11-17. This is the product definition; work should trace back to it.

The name is always written lowercase, **clare**, even at the start of a sentence and in skill metadata (owner, 2026-11-18). The npm package is `clare-ai`.

clare explains a subject in whatever form gets it across fastest: an interactive page, a few slides, a diagram, an image, a set of flashcards. Paragraphs are a last resort.

## Why

Most explanations arrive as walls of text, and AI has made that worse. People take in a picture, a demo or a few well-chosen slides far faster than an essay. clare picks the right form for the subject and builds it.

## How it works

You give clare a subject: an idea, a change, a system, a codebase. clare decides what the reader needs to understand and what form shows it best, then generates that form.

**The agent decides the form.** This is a core tenet. clare relies on the coding assistant's own judgment about each subject. It does not route subjects to formats by rule. The owner's examples of how that judgment might come out (a process as a step-through, a system as an interactive map, a comparison as a side-by-side view, facts to remember as flashcards, an argument as a few slides) are illustrations only. Neither the skills nor this record should turn them into a lookup table.

## What a view is

Each explanation clare generates is a **view**: one self-contained HTML file, with everything it needs inline and nothing fetched, so it opens from disk and keeps working. The agent checks a view before handing it over, and opens it for the user where it can. Views go in `clare/` at the project root (the repository root, or the working directory outside one), one file per subject. clare leaves `.gitignore` alone, so each project decides whether to commit them. (Owner, 2026-11-20, CLA-3.)

A view is as simple as its subject allows. When a few well-set lines get the subject across, that is the whole view, and it is still an HTML file. clare doesn't write Markdown or other formats, and it doesn't answer in the chat instead of writing a view, so every explanation looks, opens and is checked the same way. (Owner, 2026-12-04, CLA-4. Markdown files and chat answers for simple subjects were considered and rejected for that consistency.)

The skill that makes a view prompts the agent's judgment rather than instructing it. It gives the agent points to weigh, drawn from the principles below, and sets only the rules that keep a view portable and checkable. It never says how to build a page or which form suits which kind of subject. (CLA-3.)

## The workflow

clare will also carry work between a user and an agent, through a spec-driven workflow that is the owner's alternative to OpenSpec (owner, 2026-12-22). `clare` gets a subject across to the user; the workflow gets what the user wants across to the agent too, and keeps the two aligned until the work is done. It covers anything delegated to an agent, from a complex software change to someone's taxes, and the user can be another agent. None of it is built yet: it's planned in Linear, starting with CLA-6.

It's made of **layers**. A layer can hold any number of things, so they aren't called documents or artifacts (owner, 2026-12-23):

1. **Brief:** the problem and the new behavior wanted, as efficiently and effectively as possible. Sometimes that's words, but not always. ("Intent" was rejected as a name because Anthropic's SDLC uses it.)
2. **Specs:** the full contract of requirements and behavior that the work is tested against. Always explicit, whether or not the user reads it. A change edits the project's specs in place on its branch and merges them like code, instead of writing change specs and syncing them as OpenSpec does.
3. **Design:** how, when there are real choices to make. It can send the work back to change the brief or specs when something turns out to be impossible or difficult, and its decisions can be asked up to the user.
4. **Implementation:** the thing itself, whether it's code or a tax return. There are no tasks: the implementing agent works out its own steps, and keeps a record of what it has done instead.

Why not OpenSpec (owner, 2026-12-22): its problem-then-solution model and its specs are worth keeping, but its documents are rigid templates, very wordy, and Markdown only, and it needs installed software. It also made the owner write a proposal and design after the fact for a skill whose draft already said everything. So the workflow is skills only, readers can go as deep as they need to, and simple work uses fewer layers.

How work is reviewed and approved, on pull requests or elsewhere, is out of scope and is probably flo's to answer (owner, 2026-12-22). The workflow is clare's rather than flo's because clare is the interface between an agent and its user.

## Principles

1. **Choose the form for the subject.** Don't default to one format.
2. **Show, don't tell.** If it can be seen or tried, don't describe it.
3. **Use as few words as possible.** Every sentence has to earn its place.
4. **Get the important part in first.** A reader who stops early still leaves with the main point.
5. **Stay true to the source.** Each view names what it explains, so it can be checked and kept current.

The principles cover everything clare puts in front of the user, not just the views: what the agent says on clare's behalf, such as a question about the subject or the message that hands over a page, is brief and puts the main point first too (owner, 2026-11-20, CLA-3 review).

These are the owner's intent for how clare behaves. clare's skills will turn them into working guidance for the agent. Once a skill does, that skill holds the operative wording and changes are made there. This section stays as the intent the skill is checked against, and it is not copied into or kept in sync with the skill text.

## What it ships as

An **npm package containing a set of skills** that coding assistants pick up and use. It is assistant-agnostic: it must work with most coding assistants, not only Claude. Nothing in it may depend on one vendor's tools or formats. (Decided 2026-11-17; a Claude Code plugin was considered and rejected for this reason.)

The package is `clare-ai`, because the npm name `clare` belongs to an unrelated package. Its command is `clare`. A project installs clare with `npx clare-ai init`, which copies clare's skills into `.agents/skills/`, the shared location that Codex, Copilot, Cursor, Gemini CLI and others read. It touches only clare's own folders there.

`clare update` (`npx clare-ai update`) is how a project updates: it moves the global `clare` command (when that's what ran), the project's `clare-ai` dependency and the project's clare skills to the latest version on npm. It uses npm only; other package managers aren't supported. (Decided 2026-12-17, CLA-5.) Every clare skill is named `clare` or `clare-<name>`, which is how `update` recognises clare's skills in a project.

Claude Code reads only `.claude/skills/`, never `.agents/skills/`. So when a project has a `.claude/` folder, `init` also links `.claude/skills/<skill>` to the `.agents/skills/` copy: one copy, which Claude Code finds too. That link is the package's only assistant-specific path, and nothing depends on it. (Decided 2026-11-18, CLA-2. Copying into `.claude/skills/` was rejected because two copies drift apart.)

## Scope

- **Now:** `/clare <subject>` (or the assistant's equivalent): explain one thing, now. It's one skill, named `clare`, until more are added. clare then splits into more specific skills (owner, 2026-11-20, CLA-3 review).
- **Next:** the workflow above, starting with the brief.
- **Later:** explain a whole repository, part by part, and keep those views current.
