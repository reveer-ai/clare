# Design

## Context

The skill is `skills/clare/SKILL.md`, and its text is the whole product: no code runs when it's used. Two parts of it lean every page toward visuals and interactivity:

- The description: "clare gets a subject across as effectively and efficiently as possible, as a single visual HTML page."
- The points to weigh. "Could they see it or try it, instead of reading about it?" has no counterweight asking whether the subject needs anything more than text.

The page rules (one file, inline, offline, names its sources), the location, the check and the hand-over all stay as they are. See proposal.md for motivation and scope.

## Goals / Non-Goals

**Goals:**
- A simple subject gets a simple page, without a rich subject losing its rich one.
- The change stays a few lines of skill text, in the voice the skill already has.

**Non-Goals:**
- Any change to `init`, the file location, the page rules, the check or the hand-over.
- An automated test of how simple pages come out. That's judged by using it (see Verification).

## Decisions

**The description drops "visual" and nothing else.** It becomes: "clare gets a subject across as effectively and efficiently as possible, as a single HTML page." The when-to-use half, which assistants rely on to pick the skill, is unchanged. *Alternative:* add "from a few lines to an interactive page" to the description. Rejected because the description is for being picked, and the body is where the agent learns what a page can be.

**One new point to weigh, right after the point about form:**

> - What's the least this page needs? A few well-set lines can be the whole page. Build more only when it gets the subject across better.

It sits next to "What form would get this subject across best?" so the agent weighs the form and how much of it together. It names one simple form ("a few well-set lines") on purpose. Without that example the agent has no reason to think a plain page is allowed, and naming one form is not a mapping from kinds of subject to forms. *Alternatives:*
- Rewording "Could they see it or try it" into a two-sided question. Rejected because show-don't-tell is a principle in its own right, and folding simplicity into it weakens both.
- A sentence in section 3 such as "A page can be as simple as a few lines." Rejected because section 3 holds the fixed rules, and this is judgment, not a rule.

"Well-set" is there to keep principle 3 and "Paragraphs are a last resort" in view: a simple page is short and laid out with care, not a block of prose. The existing points ("Does every word earn its place?", "Would someone who only glances at the top leave with the main point?") already hold a text page to that bar, so they stay unchanged.

**Nothing else in the skill changes.** "It renders, and anything interactive works" already applies only to what a page has. "Everything else about the page is up to you" already allows plain text.

**Record and docs.**
- `edda/vision.md`, "What a view is": a view can be as simple as a few lines of text when that gets the subject across best, and it is still one HTML file. clare doesn't write other formats or answer in the chat instead of writing a view, so every explanation looks, opens and is checked the same way (owner, 2026-12-04, CLA-4).
- `README.md`, Use: one sentence saying a view is as simple as the subject allows, from a few lines to an interactive page.
- `package.json`: `0.3.0`.

## Verification

- **Tests:** `test/skills.test.js` already checks every skill's frontmatter shape. No test asserts the description's wording, so none changes. `npm test` must pass.
- **Trying it**, by hand, before asking for PR approval, in Claude Code and one `.agents/skills/` assistant (such as Codex), in a scratch project:
  - a simple subject (such as "what a semver minor bump means") should get a short, mostly-text page;
  - a subject with moving parts (such as clare's release workflow) should still get a visual or interactive page.

  Each page still opens offline, names its sources, and is checked and opened. Results go in the PR.

## Risks / Trade-offs

- [The agent swings to plain text too often, and pages become prose] → The new point says to build more when that gets the subject across better, and the show-don't-tell and every-word points stay. The trials check a rich subject too.
- [The agent still overbuilds simple subjects] → Accepted for now. The new point is the line to tune with use.
- [Dropping "visual" makes the skill get picked less often] → The when-to-use half carries the triggers ("explained, shown, clared"), and that's unchanged.

## Migration Plan

Projects update with `npx clare-ai@latest init`, which replaces `.agents/skills/clare/` in place. Rollback is `npx clare-ai@0.2.0 init`.
