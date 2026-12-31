import { FlowJob, FlowProducer } from "bullmq";
import { createFlowProducer, setupQueue } from "server/database/setupQueue";

export const puppeteerRenderQueue = setupQueue("projects", "project-render", {
  attempts: 3,
  backoff: {
    type: "exponential",
    delay: 20000,
  },
  // the return values hold the full site, so don't keep many of them
  removeOnComplete: 10,
  removeOnFail: 250,
});

let flow: FlowProducer | undefined;

/**
 * Schedule the project files to be rendered.
 *
 * Does not wait for the render to complete.
 *
 * @param projectId
 * @param followUp job to run once rendered. It reads the files with `job.getChildrenValues()`
 */
export async function scheduleProjectRender(
  projectId: string,
  followUp?: Omit<FlowJob, "children">,
) {
  const name = "render-project";
  const data = { projectId };

  if (!followUp) {
    await puppeteerRenderQueue.queue.add(name, data);
    return;
  }

  flow ??= createFlowProducer();

  await flow.add({
    ...followUp,
    children: [
      {
        name,
        data,
        queueName: puppeteerRenderQueue.name,
        prefix: puppeteerRenderQueue.prefixKey,
        opts: {
          ...puppeteerRenderQueue.defaultJobOptions,
          failParentOnFailure: true,
        },
      },
    ],
  });
}
