/** Where a project is, and where Andante keeps its own git index for it. */
export interface Repo {
  root: string;
  indexFile: string;
}

/** One file that differs between two snapshots. */
export interface FileChange {
  path: string;
  /** The earlier path, when the file was moved. */
  movedFrom?: string;
  added: number;
  removed: number;
  /** Binary files have no lines, so both counts are 0. */
  binary: boolean;
}

/** An edit that has been proposed but not made. */
export interface PendingEdit {
  path: string;
  content: string;
}

/** Returns the current commit id, or null if nothing has been committed. */
export function headCommit(repo: Repo): string | null {
  throw new Error("not built yet");
}

/** Records the project as it is now, plus any pending edits, and returns the tree id. */
export function takeSnapshot(repo: Repo, pending: PendingEdit[] = []): string {
  throw new Error("not built yet");
}

/** Lists what differs. `from` is a commit or tree id, or null for an empty project. */
export function listChanges(repo: Repo, from: string | null, to: string): FileChange[] {
  throw new Error("not built yet");
}

/** Adds up added and removed lines. This is the number the size limit applies to. */
export function countLines(changes: FileChange[]): number {
  throw new Error("not built yet");
}

/**
 * Commits exactly the given snapshot and returns the new commit id.
 * Throws if the current commit is no longer `parent`.
 */
export function commitSnapshot(repo: Repo, parent: string | null, tree: string, message: string): string {
  throw new Error("not built yet");
}
