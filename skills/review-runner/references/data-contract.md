# data.js contract

`data.js` is the only content file the runner reads. Write it as a plain script that assigns `window.REVIEW_DATA`. A complete example is in [../assets/data.example.js](../assets/data.example.js) (fictional bakery); imitate its shape and density, not its domain.

```js
window.REVIEW_DATA = {
  runId: 'acme-web-138-145',            // namespace of localStorage/IndexedDB, see "runId"
  lang: 'pt',                          // 'pt' or 'en': interface language, same as the issues
  generatedAt: '2026-12-16',
  project: { name: 'Acme Web', repo: 'acme/web' },
  source:  { kind: 'Intervalo', label: '#138 a #145', command: '/review-runner #138-#145' },
  issues: [{
    n: 142,
    title: 'Allow partial orders when a pickup day sells out',
    url: 'https://github.com/acme/web/issues/142',
    labels: ['feature', 'checkout'],
    summary: ['Paragraph 1: how it works today.', 'Paragraph 2: how it works after the change.'],
    criteria: ['Acceptance criterion 1', 'Acceptance criterion 2'],
    prereq: 'Optional. State the tester must set up before step 1.',
    steps: [{ do: 'One action the tester performs.', expect: 'What they should see.' }]
  }]
};
```

## Fields

| Field | Rule |
|---|---|
| `lang` | `"pt"` or `"en"`, chosen from the issues: the language of their titles and bodies (majority if mixed; the user's language on a tie). Anything else: `"en"`. It sets the interface and the report headings; everything below is written in the issues' language. |
| `runId` | Lowercase kebab, ASCII: `<repo-name>-<input-slug>` (`acme-web-138-145`, `acme-web-project-3`, `acme-web-backlog`). Same input gives the same id, so progress survives regenerating the page. |
| `source.kind` / `label` | `kind` is one of (pt) "Intervalo", "Issues", "Projeto", "Backlog", "Milestone", "Label" or (en) "Range", "Issues", "Project", "Backlog", "Milestone", "Label". `label` is what the user typed or the project name (`#138 a #145` or `#138 to #145`, `Sprint 14`). |
| `source.command` | The command as the user ran it. |
| `n`, `title`, `url`, `labels` | Straight from GitHub. `url` is the real issue URL (`gh issue view --json url`). Never build it by hand when `gh` can return it. |
| `summary` | 2 paragraphs, 2-3 sentences each. Paragraph 1 is today, paragraph 2 is after. Written for the person doing the review, in the language of the issue. Name real roles or personas from the repo's domain; no function names or file paths (they belong in the steps only when the tester needs them). |
| `criteria` | The issue's acceptance criteria, shortened to one line each. When the issue has none, derive 2-4 from its description and say nothing about it being derived. |
| `prereq` | Only when the tester must prepare something (seed data, an account, a feature flag, a second browser). One sentence. Omit otherwise. |
| `steps` | 3-7 per issue. See below. |

## Writing steps

- One action per step (`do`), one observable result (`expect`). No "and then".
- Start from a state the tester can reach: the login, the route, the button label as they appear in the UI. Take them from the code and UI copy you verified, never from memory.
- Cover the happy path first, then the edge cases the issue names (limits, empty state, permission, error). End with a check that nothing else broke when that is cheap.
- `expect` is what a person sees or can look up (text on screen, a row in a table, an email in the inbox). Not "the function returns X".
- When the issue is already merged, read the linked PR (description and changed file names) to see what actually shipped, and test that.
- When you cannot tell how to reach a screen or what the UI says, write the step with what you do know and add the gap to `prereq`. Do not invent labels, routes or data.
- Same language as `lang`, which is the issues' language.

## Checks before delivering

- The file parses: `node -e "global.window={}; require('./data.js'); console.log(window.REVIEW_DATA.issues.length)"`.
- `lang` is `"pt"` or `"en"` and matches the language of the content you wrote.
- Every issue has `n`, `title`, `url`, `summary` (2 items), at least 1 `criteria` and 3-7 `steps`.
- Every `url` is `https://github.com/<owner>/<repo>/issues/<n>` (or `/pull/<n>`) and matches `n`.
- No two issues share an `n`; order is ascending unless a project defines the order.
