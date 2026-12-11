import { galleryPhotos } from "../photo-gallery/gallery-data.ts";
import type { Job } from "./job-survey-data.ts";
import { getAssignedSurveyors } from "./job-assignment.ts";

/** Container numbers come from the gallery so search can match unit numbers. */
const containersByJob = new Map<string, string[]>();
for (const photo of galleryPhotos) {
  const list = containersByJob.get(photo.jobReference) ?? [];
  if (!list.includes(photo.container)) list.push(photo.container);
  containersByJob.set(photo.jobReference, list);
}

export const getJobSearchValues = (job: Job): string[] => [
  job.reference,
  job.orderNo ?? "",
  job.company ?? "",
  job.surveyType,
  job.client,
  job.depot,
  job.city,
  ...getAssignedSurveyors(job),
  ...(job.containers?.map((container) => container.number) ?? []),
  ...(containersByJob.get(job.reference) ?? []),
];
