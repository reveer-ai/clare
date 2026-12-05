# Proposal

Implements Linear issue **CLA-4** (Let simple subjects get simple views).

## Why

Some subjects are best got across with a few lines of well-set text, but the `clare` skill pushes every subject toward a visual, interactive page. Its description promises "a single visual HTML page", and its points to weigh ask whether the reader could see or try the subject, but never whether something simpler would do. So a simple subject can end up with more page than it needs, which works against principles 1 (choose the form for the subject) and 3 (use as few words as possible).

## What Changes

- **A view stays one self-contained HTML file, always.** clare writes no Markdown files, and it doesn't answer in the chat instead of writing a view. Keeping one kind of output makes every view look, open, check and update the same way (owner, 2026-12-04).
- **The skill makes clear that a simple page is a valid form.** When a few lines, a short list or a table get the subject across best, the page can be just that. The points to weigh gain a question along the lines of "what's the least this page needs to get the subject across?", so the agent doesn't build more than the subject needs. The existing points (show rather than tell, main point first) stay, so a simple page is still not a wall of text: paragraphs remain a last resort.
- **The skill's description drops "visual"**, so it describes an HTML page without implying every page is a picture or an app.
- **The skill still doesn't map subjects to forms.** It gains a point to weigh, not a rule such as "use text for definitions".
- Release as `0.3.0`.

Out of scope: rendering Markdown inside a view, or shipping a stylesheet or template to speed up text-heavy pages. Every view would have to carry its own Markdown parser, and agents write simple HTML as easily as Markdown. An optional skill resource can come later if text pages turn out slow to write or inconsistent.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `explain`: the skill's description no longer says the page is visual, and the points the agent weighs when choosing a form cover keeping the page as simple as the subject allows. The single-HTML-file requirement is unchanged.

## Impact

- `skills/clare/SKILL.md`: new description and one more point to weigh. Still plain Markdown, with nothing assistant-specific.
- `package.json` version goes to `0.3.0`. `README.md` says a view can be as simple as the subject allows.
- `edda/vision.md`: "What a view is" records that a view is always HTML, that it can be as simple as a few lines of text, and that clare doesn't answer in the chat in place of a view.
