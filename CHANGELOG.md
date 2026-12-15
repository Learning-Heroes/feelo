# Changelog

Every change that reaches a pull request adds one line here, in the user's
words. The worker writes it, the reviewer checks it. Format: Keep a Changelog.

## Unreleased

### Added
- Several tasks can now run at the same time: each one gets its own worktree, branch and terminal pane with a coordinator, the number in flight is capped, and two tasks that plan to change the same file are caught before the work starts.

