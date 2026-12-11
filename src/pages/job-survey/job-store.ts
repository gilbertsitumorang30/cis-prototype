import type { Job, JobStatus } from "./job-survey-data.ts";
import { jobs } from "./job-survey-data.ts";

/**
 * In-memory job store for the prototype.
 *
 * Jobs created from the Create dialog survive navigation between pages for the
 * duration of the session, but reset on a full page reload. This keeps the
 * prototype predictable without introducing a backend or stale localStorage.
 */

type StatusSource = Pick<
  Job,
  "completedAt" | "completedUnits" | "units" | "surveyor"
>;

/**
 * Status follows the work, it is never set by hand:
 * approved → Completed, every unit submitted → Needs Review, some progress →
 * In Progress, someone assigned → Assigned, otherwise Unassigned.
 */
export const deriveJobStatus = (job: StatusSource): JobStatus => {
  if (job.completedAt) return "Completed";
  if (job.units > 0 && job.completedUnits >= job.units) return "Needs Review";
  if (job.completedUnits > 0) return "In Progress";
  if (job.surveyor) return "Assigned";
  return "Unassigned";
};

const withDerivedStatus = (job: Job): Job => ({
  ...job,
  status: deriveJobStatus(job),
});

let store: Job[] = jobs.map(withDerivedStatus);

export const getJobs = () => store;

export const getJobById = (id: number) =>
  store.find((job) => job.id === id) ?? null;

export const addJob = (job: Job) => {
  store = [withDerivedStatus(job), ...store];
};

export const updateJob = (id: number, patch: Partial<Job>) => {
  store = store.map((job) =>
    job.id === id ? withDerivedStatus({ ...job, ...patch }) : job,
  );
};
