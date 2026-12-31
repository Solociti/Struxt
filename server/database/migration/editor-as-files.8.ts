import { AssetModel } from "common/models/assets/AssetModel";
import { DataPropsOnly } from "common/models/Model";
import {
  ProjectModel,
  ProjectModelEditorData,
} from "common/models/projects/ProjectModel";
import { saveAsset } from "server/api/assets/saveAsset";
import { updateManifest } from "server/api/studio/manifest/updateManifest";
import { getCollection } from "server/database/mongodb";
import { createSimpleId } from "server/utils/createId";

const manifestAssetPath = "/.studio/manifest.json";

/**
 * Save the legacy project as a Studio manifest and register its asset.
 *
 * @param project
 */
async function migrateProject(
  project: DataPropsOnly<ProjectModel> & {
    editorData: ProjectModelEditorData;
  },
) {
  const {
    assets: _assets,
    migrated: _migrated,
    ...editorData
  } = project.editorData;
  const assets = await getCollection<AssetModel>("assets");
  const existing = await assets.findOne({
    projectId: project.projectId,
    path: manifestAssetPath,
  });
  if (existing && (!existing.uuid || !existing.isStudio)) {
    throw new Error(
      `Conflicting asset at ${manifestAssetPath} in ${project.projectId}.`,
    );
  }

  const assetId = existing?.uuid
    ? existing.uuid
    : await createSimpleId("asset");

  // setup the asset file for the manifest file
  const asset = new AssetModel({
    uuid: assetId,
    projectId: project.projectId,
    path: manifestAssetPath,
    displayName: "manifest.json",
    isStudio: true,
    readOnly: false,
    size: 0,
    created: project.created,
    updated: project.updated,
  });
  await saveAsset(asset);

  // update the manifest on disk
  await updateManifest(project.projectId, asset.uuid, editorData);

  // TODO: render the project html + css files
}

/**
 * Stage legacy projects as Studio manifests.
 */
export async function up() {
  // update existing assets props to include isStudio and readOnly
  // this makes filters easier to manage
  const assets = await getCollection<AssetModel>("assets");
  await assets.updateMany(
    { isStudio: { $exists: false } },
    { $set: { isStudio: false } },
  );
  await assets.updateMany(
    { readOnly: { $exists: false } },
    { $set: { readOnly: false } },
  );

  // migrate each project to manifest
  const projects = await getCollection<ProjectModel>("projects");
  const cursor = projects.find({
    editorData: { $exists: true },
  });
  for await (const project of cursor) {
    if (project.editorData) {
      await migrateProject({ ...project, editorData: project.editorData });
    }
  }
}

/**
 * Leave the original MongoDB data and staged files intact.
 */
export async function down() {}
