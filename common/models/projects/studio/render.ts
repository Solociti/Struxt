import { EditorData } from "common/models/projects/editorDataTypes";

export interface RenderedFile {
  filename: string;
  content: string;
  mimeType: string;
}

export interface RenderProjectInput {
  projectId: string;
  project: Partial<EditorData>;
}

declare global {
  interface Window {
    /**
     * Only available on the headless render page
     */
    struxtRenderProject?: (
      input: RenderProjectInput,
    ) => Promise<RenderedFile[]>;
  }
}
