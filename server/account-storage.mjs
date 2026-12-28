import { DatabaseSync } from "node:sqlite";
import { chmodSync, existsSync, renameSync, rmdirSync, mkdirSync, unlinkSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";

// VACUUM INTO includes committed WAL changes. Publish only a complete snapshot,
// without replacing a database another process may have initialized meanwhile.
export function snapshot(source, destination) {
  mkdirSync(dirname(destination), { recursive: true, mode: 0o700 });
  const temporary = destination + "." + randomUUID() + ".tmp";
  const lock = destination + '.initializing';
  mkdirSync(lock, {mode:0o700});
  let db;
  try {
    if (existsSync(destination)) throw Object.assign(new Error("Snapshot destination exists."), {code:"EEXIST"});
    db = new DatabaseSync(source, { readOnly: true });
    db.prepare("VACUUM INTO ?").run(temporary);
    chmodSync(temporary, 0o600);
    renameSync(temporary, destination);
  } finally {
    db?.close();
    if (existsSync(temporary)) unlinkSync(temporary);
    rmdirSync(lock);
  }
}

export function accountDatabase(root, configured) {
  if (configured && !isAbsolute(configured)) throw Error("Use an absolute path for RETURN_WINDOW_ACCOUNT_DB.");
  const destination = resolve(configured || join(dirname(root), ".private", "return-window", "accounts.sqlite"));
  const fromRoot = relative(root, destination);
  if (!(fromRoot === ".." || fromRoot.startsWith(".." + sep) || isAbsolute(fromRoot))) {
    throw Error("Store the shared accounts database outside the served app folder.");
  }
  const legacy = join(root, ".private", "accounts.sqlite");
  mkdirSync(dirname(destination), { recursive: true, mode: 0o700 });
  if (!existsSync(destination) && existsSync(legacy)) {
    try { snapshot(legacy, destination); }
    catch (err) { if (err.code !== "EEXIST" || !existsSync(destination)) throw err; }
  }
  return destination;
}
