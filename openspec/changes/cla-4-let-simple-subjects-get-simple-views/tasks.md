# Tasks

## 1. The skill

- [x] 1.1 In `skills/clare/SKILL.md`, drop "visual" from the description and leave the rest of it unchanged. Verify by reading it against `specs/explain` (Explain skill) and that `npm test` passes
- [x] 1.2 Add the new point to weigh from design.md right after the point about form, and change nothing else in the body. Verify by reading the skill against `specs/explain`: the point is there, a few well-set lines can be the whole page, the page must still be one HTML file, and no rule assigns a form to a kind of subject. Then check it against the principles in `edda/vision.md`

## 2. Release and docs

- [ ] 2.1 Set `version` to `0.3.0` in `package.json` and verify `node bin/clare.js --version` prints `0.3.0`
- [ ] 2.2 Add one sentence to the Use section of `README.md`: a view is as simple as the subject allows, from a few lines to an interactive page. Verify it matches the skill

## 3. Project record

- [ ] 3.1 Update "What a view is" in `edda/vision.md`: a view can be as simple as a few lines of text and is still one HTML file, and clare doesn't write other formats or answer in the chat instead of writing a view (owner, 2026-12-04, CLA-4). Verify nothing in it restates the skill's wording and that `edda/index.md` still describes `vision.md` accurately

## 4. Try it

- [ ] 4.1 In a scratch git project with `0.3.0` installed from the packed tarball (`npm pack`, then `npx ./clare-ai-0.3.0.tgz init`), run the skill in Claude Code and in at least one `.agents/skills/` assistant (such as Codex) on a simple subject ("what a semver minor bump means") and on one with moving parts (clare's release workflow). Verify the simple one gets a short, mostly-text page, the other still gets a visual or interactive one, and both are written to `clare/` as HTML, checked and opened
- [ ] 4.2 Open each page from disk with the network off and verify it displays fully and names its subject and sources. Note the results from 4.1 and 4.2 in the PR, including anything that suggests tuning the new point

## Workflow follow-up

- After the owner approves the PR: `openspec archive cla-4-let-simple-subjects-get-simple-views` on the branch, commit, push, then squash-merge. Merging releases `0.3.0`.
