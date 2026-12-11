import type { Job, JobStatus } from "./job-survey-data.ts";
import { jobs } from "./job-survey-data.ts";
import { buildJobUnitNumbers } from "./job-detail-data.ts";

/**
 * In-memory job store for the prototype.
 *
 * Jobs created from the Create dialog survive navigation between pages for the
 * duration of the session, but reset on a full page reload. This keeps the
 * prototype predictable without introducing a backend or stale localStorage.
 */

type StatusSource = Pick<
  Job,
  "completedAt" | "completedUnits" | "units" | "containers" | "surveyor"
>;

const hasSurveyor = (job: StatusSource) =>
  (job.containers ?? []).some((container) => Boolean(container.surveyor)) ||
  Boolean(job.surveyor);

/**
 * Status follows the work, it is never set by hand:
 * approved → Completed, every unit submitted → Needs Review, some progress →
 * In Progress, anyone assigned → Assigned, otherwise Draft.
 */
export const deriveJobStatus = (job: StatusSource): JobStatus => {
  if (job.completedAt) return "Completed";
  if (job.units > 0 && job.completedUnits >= job.units) return "Needs Review";
  if (job.completedUnits > 0) return "In Progress";
  if (hasSurveyor(job)) return "Assigned";
  return "Draft";
};

/**
 * Every job carries one row per unit so a job can be split between surveyors.
 * Mock jobs that only had a single surveyor get that surveyor on every unit.
 */
const withUnits = (job: Job): Job => {
  const numbers = buildJobUnitNumbers(job);
  const legacySurveyor = job.containers?.length ? null : job.surveyor;

  const containers = numbers.map((number, index) => {
    const existing = job.containers?.find(
      (container) => container.number === number,
    );

    return {
      number,
      type: existing?.type ?? "ISO Tank",
      surveyor: existing?.surveyor ?? legacySurveyor ?? null,
      // Mock jobs carry no acceptance data, so treat already-surveyed units as
      // confirmed. Anything assigned from the UI starts as waiting.
      acceptedAt: existing
        ? (existing.acceptedAt ?? null)
        : index < job.completedUnits
          ? (job.assignedAt ?? job.createdAt)
          : null,
    };
  });

  const names = [
    ...new Set(
      containers
        .map((container) => container.surveyor)
        .filter((name): name is string => Boolean(name)),
    ),
  ];

  return {
    ...job,
    containers,
    surveyor: names.length === 1 ? names[0] : null,
  };
};

const normalize = (job: Job): Job => {
  const withDerived = withUnits(job);

  return { ...withDerived, status: deriveJobStatus(withDerived) };
};

let store: Job[] = jobs.map(normalize);

export const getJobs = () => store;

export const getJobById = (id: number) =>
  store.find((job) => job.id === id) ?? null;

export const addJob = (job: Job) => {
  store = [normalize(job), ...store];
};

export const updateJob = (id: number, patch: Partial<Job>) => {
  store = store.map((job) =>
    job.id === id ? normalize({ ...job, ...patch }) : job,
  );
};

/** Assign the given units to one surveyor without touching the other units. */
export const assignUnits = (
  id: number,
  unitNumbers: string[],
  surveyorName: string,
) => {
  store = store.map((job) => {
    if (job.id !== id) return job;

    const containers = job.containers?.map((container) =>
      unitNumbers.includes(container.number)
        ? { ...container, surveyor: surveyorName, acceptedAt: null }
        : container,
    );

    return normalize({
      ...job,
      containers,
      assignedAt: job.assignedAt ?? new Date().toISOString(),
    });
  });
};
