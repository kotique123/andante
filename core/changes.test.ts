import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { commitSnapshot, countLines, headCommit, listChanges, takeSnapshot, type Repo } from "./changes.ts";

// "todo" lets a test fail until its unit is built. Building a unit removes it.
const todo = { todo: true };

function project(files: Record<string, string>) {
  const root = mkdtempSync(join(tmpdir(), "andante-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  const write = (path: string, text: string) => writeFileSync(join(root, path), text);
  git("init", "-q");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.com");
  git("config", "core.autocrlf", "false");
  const repo: Repo = { root, indexFile: join(root, ".git", "andante-index") };
  for (const [path, text] of Object.entries(files)) write(path, text);
  if (Object.keys(files).length > 0) {
    git("add", "-A");
    git("commit", "-qm", "start");
  }
  return { repo, git, write };
}

test("a new repository has no current commit", todo, () => {
  assert.equal(headCommit(project({}).repo), null);
});

test("a snapshot sees edits and new files, but not ignored ones", todo, () => {
  const { repo, write } = project({ "a.txt": "1\n2\n", ".gitignore": "*.log\n" });
  write("a.txt", "1\n3\n");
  write("new file.txt", "x\n");
  write("debug.log", "x\n");
  assert.deepEqual(listChanges(repo, headCommit(repo), takeSnapshot(repo)), [
    { path: "a.txt", added: 1, removed: 1, binary: false },
    { path: "new file.txt", added: 1, removed: 0, binary: false },
  ]);
});

test("a snapshot leaves the staging area alone", todo, () => {
  const { repo, git, write } = project({ "a.txt": "1\n" });
  write("b.txt", "x\n");
  takeSnapshot(repo);
  assert.equal(git("status", "--porcelain"), "?? b.txt");
});

test("a pending edit is measured without being made", todo, () => {
  const { repo, git } = project({ "a.txt": "1\n" });
  const tree = takeSnapshot(repo, [{ path: "a.txt", content: "1\n2\n3\n" }]);
  assert.equal(countLines(listChanges(repo, headCommit(repo), tree)), 2);
  assert.equal(git("status", "--porcelain"), "");
});

test("moving a file counts no lines", todo, () => {
  const { repo, git } = project({ "a.txt": "1\n2\n3\n" });
  git("mv", "a.txt", "b.txt");
  assert.deepEqual(listChanges(repo, headCommit(repo), takeSnapshot(repo)), [
    { path: "b.txt", movedFrom: "a.txt", added: 0, removed: 0, binary: false },
  ]);
});

test("a commit holds the reviewed snapshot, not later edits", todo, () => {
  const { repo, git, write } = project({});
  write("a.txt", "reviewed\n");
  const tree = takeSnapshot(repo);
  write("a.txt", "changed later\n");
  const commit = commitSnapshot(repo, null, tree, "Add a");
  assert.equal(headCommit(repo), commit);
  assert.equal(git("show", "HEAD:a.txt"), "reviewed");
});

test("a commit is refused when the current commit has moved", todo, () => {
  const { repo, git, write } = project({ "a.txt": "1\n" });
  const parent = headCommit(repo);
  git("commit", "-q", "--allow-empty", "-m", "someone else");
  write("a.txt", "2\n");
  assert.throws(() => commitSnapshot(repo, parent, takeSnapshot(repo), "Edit a"), /moved/);
});
