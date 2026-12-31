import { EditorAsset } from "../assets/EditorAsset";

export interface Asset {
  type: string;
  src: string;
  unitDim: string;
  height: number;
  width: number;
  id?: string;
}

export interface Style {
  selectors: string[];
  selectorsAdd?: string;
  style: Record<string, string | number>;
  wrapper?: number;
  state?: string;
  mediaText?: string;
  atRuleType?: string;
  group?: string;
}

export interface Component {
  type?: string;
  attributes?: {
    id?: string;
    for?: string;
    type?: string;
    name?: string;
    placeholder?: string;
    required?: boolean;
    multiple?: boolean;
    accept?: string;

    [key: string]: string | number | boolean | undefined;
  };
  components?: Component[];
  classes?: string[];
  tagName?: string;
  void?: boolean;
  resizable?: Record<string, boolean | number>;
  src?: string;
  address?: string;
  zoom?: string;

  customName?: string;
  "custom-name"?: string;

  content?: string;
  style?: string;
  droppable?: boolean;
  customCodePlugin__code?: string;

  head?: {
    type: string;
  };

  docEl?: {
    tagName: "html";
  };
}

interface Frame {
  component: Component;
  id: string;
}

export interface Page {
  name: string;
  frames: Frame[];
  id: string;
  settings?: Record<string, string>;
}

export interface Symbol {
  tagName: string;
  type: string;
  classes: string[];
  attributes: Record<string, string>;
  components: Component[];
  customName?: string;
  __symbols?: string[];
}

export interface ProjectSettings {
  slug: string;
  title: string;
  description: string;
  favicon: string;
  keywords: string;
  socialTitle: string;
  socialImage: string;
  socialDescription: string;
  customCodeHead: string;
  customCodeBody: string;
}

export interface EditorData {
  assets: (EditorAsset | Asset)[];
  styles: Style[];
  pages: Page[];
  symbols: Symbol[];
  dataSources: any[];
  custom: {
    projectType: string;
    id: string;
    globalPageSettings?: ProjectSettings;
  };
}
