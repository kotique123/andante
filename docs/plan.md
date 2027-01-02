# Andante implementation plan

Contents:
- Approach
- Modules
- After the first version
- How each module is checked

## Approach
The first version covers Claude Code and the Claude Desktop Code tab. OpenCode and Copilot follow once it works, so that mistakes in the core are fixed in one place first.

All seven modules below get a short plan, stubs and tests before any logic is written. They are then built in the order listed. Each pull request holds one small piece, and the next one waits until it is merged.

Node.js 26 runs TypeScript directly, so the code that ships is the code you read. There is no compile step.

## Modules

### 1. Changes
Reads git to answer three questions: what changed since the last approval, how many lines that is, and whether anything moved since review began. It also makes the commit for an approved step. Status: not started.

### 2. State
Saves and loads the current phase and step for one git worktree. Status: not started.

### 3. Rules
Decides what is allowed. Given the state, the changes and an event, it answers allow or deny with a reason. It touches no files itself, which makes it the easiest module to test and the most important to review. Status: not started.

### 4. Claude Code adapter
Turns Claude Code's hook events into the core's events and returns the answer. It also adds `/approve`, `/revise`, `/why` and `/amend`. Status: not started.

### 5. Packaging
Puts the core inside the plugin and lists it in the marketplace file, so that it installs the standard way. Status: not started.

You can install and try Andante for the first time here, on Windows. Stops and approvals will work, but the agent will not yet know how to run the phases.

### 6. Agent instructions
The text that tells the agent how to run each phase, write short plans and present a diff. Status: not started.

### 7. Scenarios
Plays whole situations through a real adapter, such as an edit during review or an agent trying to approve itself. Later adapters must pass the same set. Status: not started.

The first version is done when these pass and you have built one small project with Andante.

## After the first version
1. OpenCode adapter, tried by a tester who uses it.
2. Copilot adapter, for the CLI and the app. Its first task is to find out whether Copilot can tell that a person typed `/approve`.
3. A listing in Anthropic's plugin directory, if it is wanted.

## How each module is checked
Tests use Node's built-in test runner, so they need no extra packages. GitHub runs them on Windows, macOS and Linux for every pull request. The real behaviour in the Claude Desktop app can only be tried by hand.
