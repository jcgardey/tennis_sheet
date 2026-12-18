---
name: exec-plan
description: Carry out an implementation plan from the shared docs/plans folder in the Tennis Sheet frontend, from branch to pull request. Use when implementing a feature, fix or refactor in this repo.
---

# Execute a plan (frontend)

Go through these sections in order.

## 1. Plan

- Plans live in `../docs/plans/`, in the parent folder shared by both repos. Find the task's plan there. If more than one could match, ask which one.
- If there's no plan, ask whether to write one first with `write-plan` (run from the parent folder) or go ahead without it.
- In a joint plan, do only the steps tagged `[Front]`. If an earlier `[API]` step they depend on isn't checked off, say so before starting.
- Implement the plan's steps in order and check off each one (`[x]`) when it's done.
- If the plan turns out to be wrong, stop, explain why and update it before going on. Don't silently diverge from it.
- Set **Status** to `In progress` when you start and to `Done` once every step is checked off and the PR is open.
- Commit the plan in the parent repo, and only the plan file, with a `docs:` message, then push it. Do this when you start and again once the PR is open.
  Run `git -C .. pull --rebase` first, since a session in the other repo may update the same joint plan.
  If `..` isn't a git repo or has no remote, skip this and say so.

## 2. Branch

- Start from an up-to-date `main`.
- Use the branch name from the plan, or `feature/<short-name>` / `fix/<short-name>` if there's none.
- If there are uncommitted changes that aren't part of the task, leave them alone and never commit them.

## 3. Commits

- Small commits, one logical change each: ideally one per plan step.
- Short, descriptive message with a prefix:
  feat: New feature
  fix: Bug fix
  refactor: Code change that neither fixes bug nor adds feature
  docs: Documentation changes
  test: Adding or updating tests
  chore: Maintenance tasks

## 4. Checks

- Add or update the tests for the change.
- `npm run test` and `npx tsc --noEmit` must pass before moving on.
- `npm run lint` must show no errors that aren't already on `main`.

## 5. Browser console

Skip only if the change can't affect what runs in the browser (docs, tests, tooling).

- Run the app with `npm run dev` (reuse it if it's already running). Pages that load data need the API on `http://localhost:8080`.
- With the browser tools, open the affected pages and use the flow that changed, not just the initial load.
- If the change touches text, check both `/es` and `/en`.
- Read the console. There must be no new errors or warnings, including hydration mismatches, missing translations and failed requests.
- If an error might have been there already, check whether it also happens on `main`. Fix the new ones and mention the old ones without fixing them.
- If the app or the API can't be run, say that this step wasn't done. Don't assume it passed.

## 6. Code review

- Run `/code-review` on the branch and fix the real problems.
- If that changed any code, repeat steps 4 and 5.

## 7. Pull request

- Push the branch and open the PR against `main` with `gh pr create`.
- Brief title.
- Description of 2 bullets at most, focused on visual changes if there are any.
- After the bullets, add a `Plan:` line linking to the plan on GitHub. Build the URL from `git -C .. remote get-url origin`, the `main` branch and the plan's path.
  If there's no remote, leave the link out and say so.

In a joint plan, the steps for the other repo go in their own branch and PR in `../tennis_sheet_api`, using that repo's `exec-plan`.
