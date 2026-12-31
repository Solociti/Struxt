import { deleteApi, postApi } from "client/api/api";
import { addToastError } from "client/components/ErrorSnackBar";
import { showToastTop } from "client/components/ToastTop";
import { exportProjectFiles } from "client/editor/exportProjectFiles";
import { PublishApi } from "common/api/publish/publish";
import { Editor } from "grapesjs";

export async function publishSite(
  editor: Editor,
  projectId: string,
  type: "staging" | "production",
): Promise<PublishApi["PostResponse"] | null> {
  try {
    const files = await exportProjectFiles(editor);

    const body: PublishApi["PostBody"] = {
      projectId,
      type,
      files,
    };

    const result = await postApi<PublishApi>(["/api/publish", projectId], body);

    if (result.success) {
      showToastTop(`Published ${type}.`, "check", "success", 2500);
    }

    return result;
  } catch (error: unknown) {
    if (error instanceof Error) {
      addToastError(error);
    } else {
      addToastError(new Error("Unknown error occurred while publishing site"));
    }
  }
  return null;
}

/**
 * Unpublish the active site for the project
 *
 * @param projectId
 * @returns
 */
export async function unpublishProject(projectId: string) {
  return await deleteApi<PublishApi>(["/api/publish", projectId], {});
}
