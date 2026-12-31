import { ProjectModel } from "common/models/projects/ProjectModel";
import { describe, expect, test, vi } from "vitest";
import { getProjectData } from "../projects/getProject";
import { publishProject } from "./publishProject";
import { savePublish } from "./savePublish";

vi.mock("../projects/getProject", () => ({ getProjectData: vi.fn() }));
vi.mock("../projects/projectScreenshots", () => ({
  schedulePublishScreenshot: vi.fn(),
}));
vi.mock("./queue", () => ({ scheduleCleanPublish: vi.fn() }));
vi.mock("./savePublish", () => ({
  savePublish: vi.fn(),
  setActivePublish: vi.fn(),
}));

describe("publishProject", () => {
  test("rejects missing editor data before publishing", async () => {
    vi.mocked(getProjectData).mockResolvedValue(new ProjectModel());

    await expect(
      publishProject("project", "staging", [], {
        userId: "user",
        displayName: "User",
      }),
    ).rejects.toThrow("Cannot publish: project editor data is unavailable.");
    expect(savePublish).not.toHaveBeenCalled();
  });
});
