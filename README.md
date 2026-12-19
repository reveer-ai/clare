# clare

clare explains a subject in whatever form gets it across fastest: an interactive page, a few slides, a diagram, an image, a set of flashcards. Paragraphs are a last resort.

It ships as a set of skills that any coding assistant can use.

## Install

In your project:

```sh
npx clare-ai init
```

Note the package name: it's **`clare-ai`**. The `clare` package on npm is unrelated, so `npx clare init` won't run this.

`init` copies clare's skills into `.agents/skills/`, the folder that Codex, Copilot, Cursor, Gemini CLI and others read. It changes only clare's own folders there.

Claude Code reads only `.claude/skills/`. If your project has a `.claude/` folder, `init` also links `.claude/skills/<skill>` to the copy in `.agents/skills/`, so there's still one copy. If you add `.claude/` later, run `init` again.

## Update

In your project:

```sh
npx clare-ai update
```

If you installed clare globally with `npm install -g clare-ai`, `clare update` works too.

`update` asks npm for the latest version of clare, then updates each of these that's there, in this order:

1. The global `clare` command, when that's the one you ran.
2. Your project's `clare-ai` dependency, when `package.json` lists it. npm updates `package.json` and the lockfile, and the dependency keeps its style: `^0.3.0` becomes `^0.4.0`, `~0.3.0` becomes `~0.4.0`, and a pinned `0.3.0` becomes `0.4.0`. Any other spec, such as `latest` or a URL, is left for you to change.
3. Your project's clare skills, using the new version's `init`. This replaces clare's skill folders, including any edits you made to them.

If a step fails, `update` stops there and says what it had already updated, and your skills stay as they were. It uses npm only, so in a project that uses another package manager it may add a `package-lock.json`.

`update` arrived in clare 0.4.0. If your copy is older, update once with:

```sh
npx clare-ai@latest update
```

and if you installed it globally, with `npm install -g clare-ai@latest`.

## Use

Ask your assistant to explain something:

```
/clare <subject>
```

Or ask for clare by name, such as "use clare to explain the auth flow". With no subject, clare explains what you've just been working on if that's clear, and asks if it isn't.

Each explanation is one self-contained HTML file in `clare/` at the project root, such as `clare/auth-flow.html`. It's as simple as the subject allows: a few lines when that's enough, or a diagram or something to try when that shows it better. clare opens it for you when your assistant can run commands. It works from disk, offline. clare doesn't change your `.gitignore`, so you decide whether to commit them.

## License

MIT
