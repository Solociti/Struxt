import fs from "node:fs";
import { stat } from "node:fs/promises";
import { promisify } from "node:util";

const mkdir = promisify(fs.mkdir);

/**
 * Recursively create a directory
 *
 * @param dir
 * @returns
 */
export async function mkDirRecursive(dir: string) {
  const exists = fs.existsSync(dir);
  if (exists) {
    return;
  }

  await mkdir(dir, { recursive: true });
}

/**
 * Ensure a directory exists
 *
 * Optionally throw if not a directory
 *
 * @param dir
 * @param throwIfFalse
 * @returns
 */
export async function ensureDir(dir: string, throwIfFalse = false) {
  await mkDirRecursive(dir);

  const st = await stat(dir);
  if (st.isDirectory()) {
    return true;
  }

  if (throwIfFalse) {
    throw new Error(`${dir} is not a directory`);
  }

  return false;
}
