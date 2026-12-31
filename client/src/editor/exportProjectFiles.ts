import { RenderedFile } from "common/models/projects/studio/render";
import { Editor } from "grapesjs";

/**
 * Export the site files (html, css, etc.) for the project loaded in the editor.
 *
 * @param editor
 * @returns
 */
export async function exportProjectFiles(
  editor: Editor,
): Promise<RenderedFile[]> {
  return await editor.runCommand("studio:projectFiles", {
    skipProject: true,
  });
}
