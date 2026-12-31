import { Model } from "common/models/Model";
import {
  Page,
  ProjectSettings,
  Style,
  Symbol,
} from "common/models/projects/editorDataTypes";

export class StudioManifestModel extends Model {
  public styles: Style[] = [];

  public pages: Page[] = [];

  public symbols: Symbol[] = [];

  public custom: {
    projectType: string;
    id: string;
    globalPageSettings?: ProjectSettings;
  } = { projectType: "", id: "" };

  /**
   * Create a manifest from Studio project data without assets.
   *
   * @param data
   */
  constructor(data?: Partial<StudioManifestModel>) {
    super();

    if (data) {
      this.update(data);
    }
  }

  update(data: Partial<StudioManifestModel>) {
    Object.assign(this, data);
  }

  clone() {
    return new StudioManifestModel(JSON.parse(JSON.stringify(this)));
  }
}
