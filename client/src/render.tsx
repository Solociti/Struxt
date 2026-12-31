import {
  RenderedFile,
  RenderProjectInput,
} from "common/models/projects/studio/render";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "./bootstrap/Theme";
import { exportProjectFiles } from "./editor/exportProjectFiles";
import { StruxtStudioEditor } from "./editor/StruxtStudioEditor";

const renderTimeoutMs = 60_000;

const root = createRoot(document.getElementById("app") as HTMLElement);

/**
 * Load the project into the editor and export its files.
 *
 * Can only be called once per page load.
 *
 * @param param0
 * @returns
 */
function renderProject({
  projectId,
  project,
}: RenderProjectInput): Promise<RenderedFile[]> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error("Timed out waiting for the editor to load."));
    }, renderTimeoutMs);

    root.render(
      <ThemeProvider>
        <StruxtStudioEditor
          options={{
            project: {
              type: "web",
              id: projectId,
            },
            assets: {
              storageType: "self",
              onUpload: async () => [],
              onDelete: async () => {},
            },
            storage: {
              type: "self",
              onLoad: async () => ({ project: project as any }),
              onSave: async () => {},
            },
          }}
          onReady={(editor) => {
            exportProjectFiles(editor as any)
              .then(resolve, reject)
              .finally(() => clearTimeout(timeout));
          }}
        />
      </ThemeProvider>,
    );
  });
}

window.struxtRenderProject = renderProject;
