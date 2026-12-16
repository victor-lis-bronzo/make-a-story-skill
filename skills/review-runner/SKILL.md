---
name: review-runner
description: Generates a self-contained HTML review runner from GitHub issues, a project, a backlog or a range. A sidebar lists the issues; each one opens with a plain-language explanation, a link to GitHub, a numbered test script, and a field for notes and screenshots (paste with Ctrl+V or pick files). Progress is saved in the browser and exported as a report to hand back to Claude. Use when the user runs /review-runner, or asks to review, QA or acceptance-test a set of issues, build a test script or "roteiro de teste" for issues, or to review a backlog.
---

# review-runner

You turn a set of GitHub issues into a page a person can work through: read what changed, follow the test steps, record what they saw, and send the result back to you as a report.

The page is a fixed template. **Only two files change on every run**: `data.js` (the issues, their explanation and test steps) and `tokens.css` (the colors of the app being reviewed). Everything else is copied as is.

## Input

All optional, any order:

| Input | Example | How to read it |
|---|---|---|
| Range | `#138-#145` | `gh issue view` for each number in the range; skip numbers that are not issues. |
| List | `#138 #142 #150` | Those issues. PR numbers are accepted: use the PR title and body, link `/pull/<n>`. |
| Project | `--project 3` | `gh project item-list 3 --owner <owner> --format json -L 200`, keep the issue items, keep the project's order. |
| Milestone / label | `--milestone "Sprint 14"`, `--label qa` | `gh issue list --milestone ... --label ... --state all`. |
| Backlog or nothing | `backlog` | All open issues: `gh issue list --state open -L 100`. |

Flags: `--state open|closed|all` (default `all` for ranges and lists, `open` for backlog), `--out <dir>` (default `.review-runner/`). With no input, ask which issues; do not guess.

Read only. Never comment on, label, close or edit an issue or PR.

If more than 30 issues match, say how many and ask whether to narrow it down before spending the effort. Each issue needs its own code lookup.

## Workflow

1. **Resolve.** Build the list of issues (number, title, url, labels, state, body, comments). Use `gh ... --json` so the urls and numbers are real. Note the repo (`gh repo view --json nameWithOwner`).
2. **Digest** each issue (working notes, not output): who is affected, how it behaves today, what the change is, acceptance criteria, what the issue does not say. For an issue that is already merged, find its pull request (`gh issue view --json closedByPullRequestsReferences`, or search PRs for `closes #<n>`) and read the description and the names of the changed files: test what actually shipped.
3. **Facts.** Dispatch sub-agents (a few issues each, in parallel) to find, in the code, how a tester reaches and sees the behavior: routes and screens, button and field labels, test accounts, seeds and fixtures, flags, how to start the app. They return verified facts with `file:line`, never guesses. Skip this when the repo has no code for the feature.
4. **Theme.** Read the app's design tokens and write `tokens.css`. Follow [references/theme.md](references/theme.md).
5. **Write `data.js`.** Follow [references/data-contract.md](references/data-contract.md). First pick `lang` from the issues (see Language below). Then write a two-paragraph summary (today and after), the acceptance criteria, an optional prerequisite, and 3-7 test steps, each with one action and one expected result.
6. **Assemble.** Create `<out>/<slug>/` (slug: `<repo>-<input>` as in `runId`; if the folder exists for the same input, update `data.js` and `tokens.css` in place) and copy these files from this skill's `assets/` **without editing them**: `index.html`, `styles.css`, `runner.js`, `main.js`. Write your `tokens.css` and `data.js` next to them.
7. **Verify.** Run the checks below. Fix and re-check until all pass.
8. **Hand off.** Reply with the path to `index.html`, the number of issues and steps, anything you could not verify (and where it shows up in the page), whether dark mode was copied or derived, and an offer to open it (`start` on Windows, `open` on macOS, `xdg-open` on Linux). If `<out>` is inside the repo and not ignored, suggest adding `.review-runner/` to `.gitignore`. Remind the user to press the export button (**Exportar relatório** / **Export report**) when done and give you the `.zip` (or its `report.md`).

## Verify

- `data.js` parses and meets the checks in [references/data-contract.md](references/data-contract.md).
- `styles.css`, `runner.js`, `main.js` and `index.html` are byte-identical to the ones in `assets/`.
- `tokens.css` defines every token in [references/theme.md](references/theme.md) in both the light and the dark block.
- `grep -rnEi "(src|href)=[\"']?(https?:)?//|@import|url\([\"']?(https?:)?//" <out>/<slug>` finds nothing (the issue links live in `data.js`, not in the HTML).
- Open `index.html` in a browser when one is available (Chrome headless, or the built-in browser), confirm the sidebar lists every issue and the first issue shows its steps, and that the console has no errors.

## What the page does

- **Sidebar:** the source (range, project, backlog), overall progress, search, status filter, and each issue with its status and `done/total` steps.
- **Issue:** title, labels, "View on GitHub", the explanation, a numbered list of steps with Passed / Failed / Skipped and an optional note per step, a result for the issue (Approved / Rejected / Blocked), free-text observations, and screenshots.
- **Screenshots:** `Ctrl+V` pastes an image anywhere on the page into the open issue; drag and drop or "Escolher imagens" attach existing files. Each can have a caption.
- **Saving:** everything persists in the browser on its own. Text and results go to `localStorage` (key `rr:<runId>:state`); images go to IndexedDB because `localStorage` overflows after a few screenshots. Reopening the file resumes where the user stopped. Changing the steps of an issue that already has progress shifts the saved results: use a new `runId` (`-2`) in that case.
- **Export:** the export button offers a `.zip` (`report.md` plus `prints/<issue>-<n>.png`), only the `.md`, or copy to the clipboard. The report lists, per issue, the status, the result of each step, notes, observations and the screenshot files, and opens with an instruction to you.
- **Language:** `lang` in `data.js` is `"pt"` or `"en"`. It switches the whole interface (buttons, labels, dialogs) and the headings and instruction of the exported report. Pick it from the issues: the language of their titles and bodies; if they are mixed, the majority; on a tie, the language the user is writing to you in. For any other language use `"en"` for the interface and still write the content (`summary`, `criteria`, `steps`, `source.kind`/`label`) in the issues' language. Adding a language means adding a block to the `TX` table in `assets/runner.js`.

## Receiving the report

When the user hands you a report (a `report.md`, a `.zip`, or a folder with `prints/`):

1. Read `report.md` first. Look at every screenshot a failed issue references; do not describe them from the file names.
2. Work on issues marked **REPROVADA** / **REJECTED** (reproduce from the failing step and its note, find the cause in the code, propose or make the fix) and **BLOQUEADA** / **BLOCKED** (find what blocked the tester, usually environment or data). Skip **APROVADA** / **APPROVED**. Ask about issues with no result.
3. Report back per issue: cause, fix or proposal, and how the tester can re-check it. If the user wants a fresh run for the fixed issues, run this skill again with those numbers.
