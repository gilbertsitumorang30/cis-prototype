import type { Job } from "./job-survey-data.ts";

/** Names of everyone currently holding at least one unit in this job. */
export const getAssignedSurveyors = (job: Job): string[] => {
  const names = (job.containers ?? [])
    .map((container) => container.surveyor)
    .filter((name): name is string => Boolean(name));

  if (names.length === 0 && job.surveyor) return [job.surveyor];

  return [...new Set(names)].sort();
};

/** How many units already have a surveyor. */
export const getAssignedUnitCount = (job: Job): number => {
  const containers = job.containers ?? [];
  if (containers.length === 0) return job.surveyor ? job.units : 0;

  return containers.filter((container) => Boolean(container.surveyor)).length;
};

export const getUnitSurveyor = (job: Job, unitNumber: string): string | null =>
  job.containers?.find((container) => container.number === unitNumber)
    ?.surveyor ?? null;
