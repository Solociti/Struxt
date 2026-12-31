import { rteProseMirror } from "@grapesjs/studio-sdk-plugins";
import StudioEditor from "@grapesjs/studio-sdk/react";
import customCodePlugin from "grapesjs-custom-code";
import parserPostCSS from "grapesjs-parser-postcss";
import { ComponentProps } from "react";
import { globalStyles } from "./defaultValues";
import { setupStruxtPlugin } from "./plugin";

// @ts-ignore
import "@grapesjs/studio-sdk/style";

const licenseKey = location.hostname.includes("staging.struxt")
  ? "1ec0231ce53b49dfa4d36dd2520cd5f288a40e1e231e4acca3d6c0bb59ba5f39"
  : "39b0a964ef184394a659bb8015cc8822efcbe5c371a44a9f86883d45806f1065";

type StudioEditorProps = ComponentProps<typeof StudioEditor>;

type StudioOptions = NonNullable<StudioEditorProps["options"]>;

/**
 * The Studio editor with the Struxt setup which affects the project output.
 *
 * Shared by the editor and the headless renderer.
 *
 * @param param0
 * @returns
 */
export function StruxtStudioEditor({
  options,
  onReady,
}: {
  options: Omit<StudioOptions, "licenseKey" | "globalStyles" | "plugins"> & {
    plugins?: Extract<StudioOptions["plugins"], unknown[]>;
  };
  onReady?: StudioEditorProps["onReady"];
}) {
  return (
    <StudioEditor
      onReady={onReady}
      options={{
        ...options,
        licenseKey,
        globalStyles,
        plugins: [
          parserPostCSS,
          customCodePlugin,
          rteProseMirror?.init({
            toolbar({ items }) {
              return items.filter((item) => (item as any).id !== "image");
            },
          }),
          setupStruxtPlugin,
          ...(options.plugins || []),
        ],
      }}
    />
  );
}
