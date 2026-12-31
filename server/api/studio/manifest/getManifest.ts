import { StudioManifestModel } from "common/models/projects/studio/Manifest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { hfsReadFile } from "server/hfs/readFile";
import { ensureDir } from "server/utils/mkDir";
import { getProjectStudioDir } from "server/utils/uploadDir";

/**
 * Get the path to the manifest file.
 *
 * @param projectId
 * @returns
 */
export function getManifestPath(projectId: string) {
  const studioDir = getProjectStudioDir(projectId);
  return join(studioDir, "manifest.json");
}

/**
 * Get the studio manifest file for the given project.
 *
 * @param projectId
 */
export async function getProjectManifest(
  projectId: string,
): Promise<StudioManifestModel> {
  const studioDir = getProjectStudioDir(projectId);
  const manifestPath = getManifestPath(projectId);

  await ensureDir(studioDir);

  if (!existsSync(manifestPath)) {
    // return the default manifest
    return new StudioManifestModel({});
  }

  // read the manifest file
  const contents = await hfsReadFile(manifestPath, { encoding: "utf8" });

  if (!contents) {
    // return a default manifest
    return new StudioManifestModel({});
  }

  try {
    const data = JSON.parse(contents);
    return new StudioManifestModel(data);
  } catch {
    throw new Error("Failed to parse manifest file.");
  }
}
