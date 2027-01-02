# Andante architecture

Contents:
- Purpose
- Parts
- How a step flows
- What is stored
- What can be enforced
- Runtime
- Installation
- Size limits

## Purpose
Andante makes a coding agent work in small steps and wait for a person's approval after each one. It works for any language, because it only looks at files, git diffs and approvals. The aim is to make generated code easy to engage with, by delivering it in pieces small enough to read. Andante trusts the developer to read them. It never quizzes anyone or asks for an explanation before an approval.

## Parts

### Core
A TypeScript program that holds every rule: the phases, the size limits, and who may approve. It takes an event, such as "the agent wants to edit this file", and answers allow or deny with a reason. It knows nothing about Claude Code, OpenCode or Copilot.

### Adapters
One thin layer per tool. It translates the tool's events for the core and applies the answer. Claude Code comes first and also covers the Claude Desktop Code tab. OpenCode follows, then Copilot.

### Agent instructions
Shared text that tells the agent how to run each phase and how to write plans. Instructions guide the agent, but the core does the stopping.

### Shared tests
One set of scenarios that every adapter must pass, such as "an edit during review is refused".

Everything lives in this repository. A build step copies the core into each plugin, because Claude Code installs only the plugin's own folder.

## How a step flows
1. The agent proposes an edit, and the adapter passes it to the core.
2. The core allows it if a step is open and the total change stays within the limit.
3. When the agent stops, the step is locked for review and the diff is shown.
4. The person types `/approve` or `/revise`. The agent cannot run either one itself.
5. On approval, the core checks that nothing changed during review, commits the step and opens the next one.

The phases run in order: architecture, implementation plan, module plans with stubs and tests, then building. `/why` asks a question without changing anything, and `/amend` reopens something already approved.

## What is stored
Plans are Markdown files in the project, and each approval is a git commit. They travel with the project between tools. The current step is kept outside the project, separately for each git worktree.

## What can be enforced
Edits made with the agent's edit tools are refused before they happen. Changes made through the shell are only detected afterwards, and they block approval until the person has seen them. This guards against an agent that rushes ahead. It is not a security barrier against one that tries to break out.

## Runtime
The core runs on Node.js 26 or later and uses no third-party packages. It starts with Node's permission system on, so its own code can reach only the project and its state folder, and has no network access. It refuses to run on older versions, because Node.js 24 accepts the same settings but leaves the network open. Node cannot limit which programs the core starts, and git itself runs unrestricted. Keeping the core small and free of outside code is the main protection.

Installing the plugin does not install Node.js, so Claude Code and Copilot users need it first. In Claude Code, edits are refused if it is missing.

## Installation
Andante uses each tool's own plugin install, with no installer of its own. This repository is also the marketplace for Claude Code and Copilot, so each person adds it once. Claude Code and Copilot CLI then use their built-in plugin commands.

- Claude Desktop, Code tab: add the marketplace with one command, then install from the plugin browser. Installing with clicks alone would probably need a listing in Anthropic's directory, which can come later.
- Copilot app: add the marketplace and click Install on its Customize page.
- OpenCode: no marketplace is documented. Its own command installs the plugin from npm.

## Size limits
The defaults are 60 lines for this page and for the implementation plan, 80 for a module plan, and 150 changed lines per step. Each project can change them.
