import { AssetModel } from "common/models/assets/AssetModel";
import { getCollection } from "server/database/mongodb";

/**
 * Updates the size of an asset.
 *
 * @param assetId
 * @param size
 */
export async function updateAssetSize(assetId: string, size: number) {
  const collection = await getCollection<AssetModel>("assets");

  await collection.updateOne({ uuid: assetId }, { $set: { size } });
}
