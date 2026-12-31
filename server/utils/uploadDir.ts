import { EnvironmentTypes } from "common/models/projects/Environment";
import path, { join } from "node:path";
import { env } from "node:process";

/**
 * Get the upload directory
 *
 * @param paths
 * @returns
 */
export function getUploadDir(...paths: string[]) {
  let baseDir = env.UPLOAD_DIR || "/uploads";
  if (env.IS_DOCKER === "true") {
    baseDir = "/uploads";
  }

  return path.join(baseDir, ...paths);
}

/**
 * Get a temporary directory for the given paths.
 *
 * Files inside this directory are expected to be deleted after a short time.
 * There is a automation that clears files frequently.
 *
 * @param paths
 * @returns
 */
export function getTempDir(...paths: string[]) {
  return getUploadDir("temp", ...paths);
}

/**
 * Get the backup directory
 *
 * @param paths
 * @returns
 */
export function getBackupDir(...paths: string[]) {
  let baseDir = env.BACKUP_DIR || "/backup";
  if (env.IS_DOCKER === "true") {
    baseDir = "/backup";
  }

  return path.join(baseDir, ...paths);
}

/**
 * Get the current backup directory based on the current date
 *
 * @returns
 */
export function getCurrentBackupDir() {
  const now = new Date();
  return getBackupDir(
    [now.getDate(), now.getMonth() + 1, now.getFullYear()].join("-"),
  );
}

/**
 * Get the parent directory for the projects
 *
 * @returns
 */
export function getProjectsParentDir(...paths: string[]) {
  return getUploadDir("projects", ...paths);
}

/**
 * Get the base dir for a project
 *
 * `.../projects/{projectId}`
 *
 * @param projectId
 * @returns
 */
export function getProjectBaseDir(projectId: string) {
  return getProjectsParentDir(projectId);
}

/**
 * Get the files directory for the given project
 *
 * `.../projects/{projectId}/files`
 *
 * @param projectId
 * @returns
 */
export function getProjectFilesDir(projectId: string) {
  return getProjectsParentDir(projectId, "files");
}

/**
 * The directory that will be public when published for the given project
 *
 * `.../projects/{projectId}/files/public`
 *
 * @param projectId
 * @returns
 */
export function getProjectPublicDir(projectId: string) {
  return join(getProjectFilesDir(projectId), "public");
}

export function getProjectStudioDir(projectId: string) {
  return join(getProjectFilesDir(projectId), ".studio");
}

/**
 * Get the asset directory for the given project
 *
 * `.../projects/{projectId}/files/public/assets`
 *
 * @param projectId
 * @returns
 */
export function getAssetDir(projectId: string) {
  return join(getProjectPublicDir(projectId), "assets");
}

/**
 * Get the screenshot directory for the given project
 *
 * `.../screenshots/{projectId}`
 *
 * @param projectId
 * @returns
 */
export function getScreenshotDir(projectId?: string) {
  return getUploadDir("screenshots", projectId || "");
}

/**
 * Get the upload directory for any uploads from the sites forms
 *
 * `.../projects/{projectId}/forms`
 *
 * @param projectId
 *
 * @returns
 */
export function getProjectFormUploadDir(projectId: string | number) {
  return getUploadDir("projects", projectId.toString(), "forms");
}

/**
 * Get the base publish directory
 *
 * `/sites`
 *
 * @returns
 */
export function getBasePublishDir() {
  let baseDir = env.SITE_STORAGE_DIR || "/sites";
  if (env.IS_DOCKER === "true") {
    baseDir = "/sites";
  }
  return baseDir;
}

/**
 * Get the publish directory for the given project and publish id
 *
 * `/sites/{projectId}/{env}/{publishId}`
 *
 * @param projectId
 * @param publishId
 * @returns
 */
export function getPublishDir(
  projectId: string,
  projectEnv: EnvironmentTypes,
  publishId: string,
) {
  const baseDir = getBasePublishDir();

  return path.join(baseDir, projectId, projectEnv, publishId);
}

/**
 * Get the publish dir for a project
 *
 * `/sites/{projectId}`
 *
 * @param projectId
 * @returns
 */
export function getProjectPublishDir(projectId: string) {
  return path.join(getBasePublishDir(), projectId);
}
