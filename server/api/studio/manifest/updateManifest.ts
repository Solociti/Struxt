import { StudioManifestModel } from "common/models/projects/studio/Manifest";
import { dirname } from "node:path";
import { updateAssetSize } from "server/api/assets/update/updateAssetSize";
import { hfsWriteFile } from "server/hfs/writeFile";
import { ensureDir } from "server/utils/mkDir";
import { getManifestPath, getProjectManifest } from "./getManifest";

/**
 * Updates the manifest for a project.
 *
 * @param projectId
 * @param manifest
 */
export async function updateManifest(
  projectId: string,
  assetId: string,
  manifest: StudioManifestModel | Partial<StudioManifestModel>,
) {
  const current = await getProjectManifest(projectId);
  current.update(manifest);
  await writeManifest(projectId, assetId, current);
}

/**
 * Writes the manifest to disk.
 *
 * @param projectId
 * @param manifest
 */
export async function writeManifest(
  projectId: string,
  assetId: string,
  manifest: StudioManifestModel,
) {
  const manifestFile = getManifestPath(projectId);
  const content = JSON.stringify(manifest);

  await ensureDir(dirname(manifestFile));

  await hfsWriteFile(manifestFile, content, {
    encoding: "utf-8",
    useTempFile: true,
  });

  // update the asset size
  const size = Buffer.byteLength(JSON.stringify(manifest));
  await updateAssetSize(assetId, size);
}
