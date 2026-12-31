import { RenderedFile } from "common/models/projects/studio/render";
import puppeteer, { HTTPRequest } from "puppeteer";
import { getProjectManifest } from "server/api/studio/manifest/getManifest";

/**
 * The origin the render page sees. `localhost` is allowed by the Studio license.
 */
const renderOrigin = "http://localhost";

/**
 * The container which serves the client build
 */
const clientHost = "http://web-host:3000";

/**
 * Forward requests for the render origin to the client host, without the API.
 *
 * @param request
 */
function handleRequest(request: HTTPRequest) {
  const url = new URL(request.url());

  if (url.origin !== renderOrigin) {
    return request.continue();
  }

  if (/^\/(api|auth)(\/|$)/.test(url.pathname)) {
    return request.abort();
  }

  return request.continue({ url: `${clientHost}${url.pathname}${url.search}` });
}

/**
 * Load the project into the editor in a headless browser and export its files.
 *
 * @param projectId
 * @param logger
 * @returns
 */
export async function renderProjectFiles(
  projectId: string,
  logger?: (message: string) => void,
): Promise<RenderedFile[]> {
  const manifest = await getProjectManifest(projectId);

  if (!manifest.pages.length) {
    throw new Error(`No pages to render for project ${projectId}.`);
  }

  const browser = await puppeteer.launch();

  try {
    const page = await browser.newPage();

    await page.setRequestInterception(true);
    page.on("request", handleRequest);

    page.on("console", (msg) => {
      logger?.(`Console: ${msg.text()}`);
    });
    page.on("pageerror", (error) => {
      logger?.(`Page error: ${error}`);
    });

    const response = await page.goto(`${renderOrigin}/render/`);
    if (!response?.ok()) {
      throw new Error(
        `Could not load the render page: ${response?.status() ?? "no response"}`,
      );
    }
    await page.waitForFunction(() => Boolean(window.struxtRenderProject));

    return await page.evaluate((input) => window.struxtRenderProject!(input), {
      projectId,
      project: JSON.parse(JSON.stringify(manifest)),
    });
  } finally {
    await browser.close();
  }
}
