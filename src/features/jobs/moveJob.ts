import { setJobStatus } from "./jobsApi";
import type { JobStatus } from "./jobsApi";
import { isMoveAllowed, writeTimeline, moveTimelineText, refusalMessage } from "./timelineApi";
import type { Job } from "./jobsApi";

/** Move a job to a status if the person may, then write the timeline entry. Throws the refusal message
 *  (as a string) when the move is not allowed from this status for this person. Returns the success message. */
export async function moveJob(params: {
  job: Job;
  to: JobStatus;
  isStaff: boolean;
  isAssignedTechnician: boolean;
  actorName: string;
}): Promise<string> {
  const from = params.job.status;
  if (!params.job.itemId) throw new Error("This job was not found.");
  if (!isMoveAllowed(from, params.to, params.isStaff, params.isAssignedTechnician)) {
    throw new Error(refusalMessage(from ?? "", params.to));
  }
  await setJobStatus(params.job.itemId, params.to);
  await writeTimeline({ jobId: params.job.itemId, kind: "status", text: moveTimelineText(params.to), actorName: params.actorName });
  return `Job moved to ${params.to}.`;
}
