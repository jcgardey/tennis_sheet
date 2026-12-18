---
name: implement
description: Workflow for implementing a change in the Tennis Sheet frontend, from branch to pull request. Use when building a feature, fixing a bug or refactoring code in this repo.
---

# Implement a change (frontend)

Follow the steps in order.

## 1. Branch

- Start from an up-to-date `main`.
- Name it `feature/<short-name>` or `fix/<short-name>`.
- If there are uncommitted changes that aren't part of the task, leave them alone and never commit them.

## 2. Commits

- Small commits, one logical change each.
- Short, descriptive message with a prefix: `feat:`, `fix:`, `refactor:` or `chore:`.

## 3. Checks

- Add or update the tests for the change.
- `npm run test` and `npx tsc --noEmit` must pass before moving on.
- `npm run lint` must show no errors that aren't already on `main`.

## 4. Browser console

Skip only if the change can't affect what runs in the browser (docs, tests, tooling).

- Run the app with `npm run dev` (reuse it if it's already running). Pages that load data need the API on `http://localhost:8080`.
- With the browser tools, open the affected pages and use the flow that changed, not just the initial load.
- If the change touches text, check both `/es` and `/en`.
- Read the console. There must be no new errors or warnings, including hydration mismatches, missing translations and failed requests.
- If an error might have been there already, check whether it also happens on `main`. Fix the new ones and mention the old ones without fixing them.
- If the app or the API can't be run, say that this step wasn't done. Don't assume it passed.

## 5. Code review

- Run `/code-review` on the branch and fix the real problems.
- If that changed any code, repeat steps 3 and 4.

## 6. Pull request

- Push the branch and open the PR against `main` with `gh pr create`.
- Brief title.
- Description of 2 bullets at most, focused on visual changes if there are any.

If the task also needs API changes, they go in their own branch and PR in `../tennis_sheet_api`.
