# Changes

Contents:
- Purpose
- How it works
- Units
- To decide

## Purpose
Answers what changed since the last approval and how big the change is. It also commits an approved step.

## How it works
A snapshot records every file in the project, including new ones and leaving out ignored ones, as a git tree. Git gives each tree an id based on its content. Two snapshots with the same id are identical, which is how Andante knows that nothing moved during review.

Your own staging area is left alone until a step is approved. Andante keeps a separate index file for its snapshots.

A snapshot can also include an edit that has not happened yet. That lets the size limit refuse an edit before it is made.

The commit is built from the snapshot you reviewed, not from whatever is on disk at that moment.

## Units
- Repo: where the project is, and where Andante's index file is
- FileChange: one changed file with its line counts
- headCommit: the current commit, or null in a new repository
- takeSnapshot: records the project and returns the tree id
- listChanges: compares two snapshots
- countLines: adds up the changed lines
- commitSnapshot: commits a reviewed snapshot

## To decide
Should approving a step run the project's own commit hooks? Proposed: no. A hook such as a formatter can change code after you reviewed it. The hooks would still be worth running as part of a step's checks.
