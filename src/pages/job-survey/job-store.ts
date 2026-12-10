import type { Job } from "./job-survey-data.ts";
import { jobs } from "./job-survey-data.ts";

/**
 * In-memory job store for the prototype.
 *
 * Jobs created from the Create dialog survive navigation between pages for the
 * duration of the session, but reset on a full page reload. This keeps the
 * prototype predictable without introducing a backend or stale localStorage.
 */
let store: Job[] = [...jobs];

export const getJobs = () => store;

export const getJobById = (id: number) =>
  store.find((job) => job.id === id) ?? null;

export const addJob = (job: Job) => {
  store = [job, ...store];
};

export const updateJob = (id: number, patch: Partial<Job>) => {
  store = store.map((job) => (job.id === id ? { ...job, ...patch } : job));
};
