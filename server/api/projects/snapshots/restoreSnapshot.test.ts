import { EditorSnapshotModel } from "common/models/projects/EditorSnapshot";
import { ProjectModel } from "common/models/projects/ProjectModel";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { getProjectData } from "../getProject";
import { saveProjectEditorData } from "../saveProject";
import { restoreSnapshot } from "./restoreSnapshot";
import { createEditorSnapshot, saveEditorSnapshot } from "./saveEditorSnapshot";

vi.mock("../getProject", () => ({ getProjectData: vi.fn() }));
vi.mock("../saveProject", () => ({ saveProjectEditorData: vi.fn() }));
vi.mock("./saveEditorSnapshot", () => ({
  createEditorSnapshot: vi.fn(),
  saveEditorSnapshot: vi.fn(),
}));

describe("restoreSnapshot", () => {
  const user = { userId: "user", displayName: "User" };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("rejects missing editor data before changing the snapshot", async () => {
    const snapshot = new EditorSnapshotModel({ projectId: "project" });
    vi.mocked(getProjectData).mockResolvedValue(new ProjectModel());

    await expect(restoreSnapshot(snapshot, user)).rejects.toThrow(
      "Cannot restore snapshot: project editor data is unavailable.",
    );
    expect(snapshot.restored.active).toBe(false);
    expect(createEditorSnapshot).not.toHaveBeenCalled();
    expect(saveEditorSnapshot).not.toHaveBeenCalled();
    expect(saveProjectEditorData).not.toHaveBeenCalled();
  });

  test("snapshots the current data before restoring", async () => {
    const snapshot = new EditorSnapshotModel({ projectId: "project" });
    const project = new ProjectModel({
      editorData: new EditorSnapshotModel().editorData,
    });
    vi.mocked(getProjectData).mockResolvedValue(project);

    await expect(restoreSnapshot(snapshot, user)).resolves.toBe(true);
    expect(createEditorSnapshot).toHaveBeenCalledWith(
      "project",
      "restore",
      project.editorData,
      user,
    );
    expect(saveEditorSnapshot).toHaveBeenCalledWith(snapshot);
    expect(saveProjectEditorData).toHaveBeenCalledWith(
      "project",
      snapshot.editorData,
    );
  });
});
