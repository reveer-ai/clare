# Spec Delta

## MODIFIED Requirements

### Requirement: Explain skill
The package SHALL ship a skill named `clare` whose `SKILL.md` frontmatter has only the Agent Skills standard fields `name` and `description`. The description SHALL say that it gets a subject across as a single HTML page, and when to use it. It SHALL NOT describe the page as visual or interactive.

#### Scenario: Skill metadata
- **WHEN** the installed `.agents/skills/clare/SKILL.md` is read
- **THEN** its frontmatter has `name: clare` and a description of what it does and when to use it, with no other fields

#### Scenario: Description doesn't presume a rich page
- **WHEN** the skill's description is read
- **THEN** it says the subject is got across as a single HTML page, without calling the page visual or interactive

### Requirement: Form left to the agent
The skill SHALL give the agent points to weigh when choosing how to present the subject, drawn from clare's principles. The points SHALL include how little the page needs, and SHALL make clear that a few well-set lines of text can be the whole page. The skill SHALL NOT prescribe how to build the page or map kinds of subjects to forms.

#### Scenario: Skill text
- **WHEN** the skill's text is read
- **THEN** it contains no rule that assigns a form, layout or template to a kind of subject

#### Scenario: Simple page allowed
- **WHEN** the skill's points to weigh are read
- **THEN** one asks what the least is that the page needs, and says a few well-set lines can be the whole page

#### Scenario: Simple subject
- **GIVEN** a subject that a few lines get across, such as what a semver minor bump means
- **WHEN** the user runs the skill on it
- **THEN** the page is short and mostly text, with no interface it doesn't need

#### Scenario: Subject with moving parts
- **GIVEN** a subject with several parts or steps, such as clare's release workflow
- **WHEN** the user runs the skill on it
- **THEN** the page still shows it visually or lets the reader try it, rather than describing it in text

### Requirement: Single self-contained HTML file
Each explanation SHALL be one HTML file with all styles, scripts and images inline, making no network requests, so it opens and works from disk. This SHALL hold for every subject, however simple: the skill SHALL NOT write the explanation in another format or give it only as a reply in the conversation.

#### Scenario: Opened offline
- **GIVEN** a generated page and no network connection
- **WHEN** the page is opened from disk in a browser
- **THEN** it displays and works fully, and requests nothing from the network

#### Scenario: Simple subject is still a page
- **GIVEN** a subject that a few lines get across
- **WHEN** the user runs the skill on it
- **THEN** the explanation is written as an HTML page in `clare/`, not as a Markdown file and not only as a reply in the conversation
