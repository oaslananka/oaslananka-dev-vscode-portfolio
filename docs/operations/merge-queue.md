# Merging pull requests

GitHub's own branch rules are the only merge authority. The repository does not use a merge bot.

## How a pull request merges

- `main` requires every required check to pass on a head that is up to date with `main`, plus resolved review threads.
- Merges are squash-only.
- Renovate enables GitHub auto-merge on its dependency pull requests. GitHub merges them as soon as the required checks pass; a failing update stays open.
- Maintainers merge their own pull requests directly, or enable auto-merge on them.

## Protection policy

Do not weaken the ruleset to make a pull request merge.

If a pull request does not merge:

1. confirm the pull request is not a draft and targets `main`;
2. resolve all review threads;
3. update the branch if GitHub reports it as behind `main`;
4. fix the pull request or the CI source of the failing check;
5. preserve the required checks and ruleset requirements.
