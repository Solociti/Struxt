import { Job } from "bullmq";
import { setupWorker } from "server/database/setupQueue";
import { renderProjectFiles } from "./renderProjectFiles";

if (process.env.CONTAINER_NAME !== "puppeteer") {
  throw new Error("This worker should only run in the puppeteer container.");
}

setupWorker(
  "projects",
  "project-render",
  async (job: Job) => {
    return await renderProjectFiles(job.data.projectId, (msg) => job.log(msg));
  },
  {
    concurrency: 1,
  },
);
