import { useState } from "react";
import { toast } from "sonner";
import type { Job, JobStatus } from "./job-survey-data.ts";
import { jobs } from "./job-survey-data.ts";
import { primaryButtonClass } from "./form-styles.ts";
import { PlusIcon, SearchIcon, UserPlusIcon } from "./icons.tsx";
import CreateJobDialog from "./CreateJobDialog.tsx";
import AssignSurveyorDialog from "./AssignSurveyorDialog.tsx";

const tabs = [
  "All",
  "Unassigned",
  "Assigned",
  "In Progress",
  "Needs Review",
  "Completed",
] as const;

type Tab = (typeof tabs)[number];

const statusStyles: Record<JobStatus, string> = {
  Unassigned: "bg-warn-soft text-warn",
  Assigned:
    "bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100",
  "In Progress":
    "bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300",
  "Needs Review": "bg-warn-soft text-warn",
  Completed: "bg-pass-soft text-pass",
};

const canAssign = (status: JobStatus) =>
  status === "Unassigned" || status === "Assigned" || status === "In Progress";

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const progressPercent = (job: Job) =>
  job.units === 0 ? 0 : Math.round((job.completedUnits / job.units) * 100);

const StatusBadge = ({ status }: { status: JobStatus }) => (
  <span
    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.65rem] font-semibold ${statusStyles[status]}`}
  >
    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);

const SurveyorLabel = ({ name }: { name: string | null }) => {
  if (!name) {
    return <span className="text-xs font-medium text-warn">Unassigned</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-[0.6rem] font-semibold text-ocean-700 dark:bg-lime-500/15 dark:text-lime-300">
        {initials(name)}
      </span>
      <span className="truncate text-xs text-ink">{name}</span>
    </div>
  );
};

const JobAction = ({
  job,
  onAssign,
}: {
  job: Job;
  onAssign: () => void;
}) => {
  if (canAssign(job.status)) {
    return (
      <button
        type="button"
        onClick={onAssign}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-ocean-700 transition-colors hover:bg-ocean-50 dark:text-lime-300 dark:hover:bg-lime-500/10"
      >
        <UserPlusIcon className="h-3.5 w-3.5" />
        {job.surveyor ? "Reassign" : "Assign"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toast("Job detail is coming soon.")}
      className="shrink-0 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
    >
      View
    </button>
  );
};

const JobSurveyPage = () => {
  const [createOpen, setCreateOpen] = useState(false);
  const [assignJob, setAssignJob] = useState<Job | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("All");
  const [query, setQuery] = useState("");

  const filteredJobs = jobs.filter((job) => {
    const matchesTab = activeTab === "All" || job.status === activeTab;
    const term = query.trim().toLowerCase();
    const matchesSearch =
      term === "" ||
      [job.reference, job.client, job.depot, job.surveyor ?? ""].some(
        (value) => value.toLowerCase().includes(term),
      );

    return matchesTab && matchesSearch;
  });

  const countFor = (tab: Tab) =>
    tab === "All"
      ? jobs.length
      : jobs.filter((job) => job.status === tab).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Operations
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Survey jobs
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            Create jobs, assign surveyors, and track inspection progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          <PlusIcon />
          New job
        </button>
      </div>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl bg-surface p-1 ring-1 ring-line/10">
          {tabs.map((tab) => {
            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                aria-pressed={isActive}
                className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? "bg-page text-ink shadow-sm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {tab}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold ${
                    isActive
                      ? "bg-surface text-ink-muted"
                      : "bg-page/60 text-ink-muted"
                  }`}
                >
                  {countFor(tab)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full xl:w-72">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted/60" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search jobs..."
            aria-label="Search jobs"
            className="h-10 w-full rounded-xl border border-line/20 bg-page pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-2 focus:ring-focus/15"
          />
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line/25 bg-surface/40 px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">No jobs found</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-2xl bg-page shadow-sm ring-1 ring-line/10 xl:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line/10 bg-surface/60 text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                    <th className="px-4 py-3 font-semibold">Job / Client</th>
                    <th className="px-4 py-3 font-semibold">Depot</th>
                    <th className="px-4 py-3 font-semibold">Units</th>
                    <th className="px-4 py-3 font-semibold">Survey date</th>
                    <th className="px-4 py-3 font-semibold">Surveyor</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-line/10">
                  {filteredJobs.map((job) => {
                    const progress = progressPercent(job);

                    return (
                      <tr
                        key={job.id}
                        className="transition-colors hover:bg-surface/40"
                      >
                        <td className="px-4 py-3.5">
                          <p className="font-semibold text-ink">
                            {job.reference}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {job.client}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-ink">{job.depot}</p>
                          <p className="text-xs text-ink-muted">{job.city}</p>
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-ink">
                              {job.completedUnits}/{job.units}
                            </span>
                            <span className="h-1.5 w-14 overflow-hidden rounded-full bg-line/10">
                              <span
                                className={`block h-full rounded-full ${
                                  progress === 100 ? "bg-pass" : "bg-primary"
                                }`}
                                style={{ width: `${progress}%` }}
                              />
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 text-xs text-ink-muted">
                          {job.surveyDate}
                        </td>

                        <td className="px-4 py-3.5">
                          <SurveyorLabel name={job.surveyor} />
                        </td>

                        <td className="px-4 py-3.5">
                          <StatusBadge status={job.status} />
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <JobAction
                            job={job}
                            onAssign={() => setAssignJob(job)}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:hidden">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl bg-page p-4 shadow-sm ring-1 ring-line/10"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {job.reference}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {job.client}
                    </p>
                  </div>
                  <StatusBadge status={job.status} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-ink-muted">Depot</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {job.depot}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Survey date</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {job.surveyDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Units</dt>
                    <dd className="mt-0.5 font-medium text-ink">
                      {job.completedUnits}/{job.units}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-line/10 pt-3">
                  <SurveyorLabel name={job.surveyor} />
                  <JobAction job={job} onAssign={() => setAssignJob(job)} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {createOpen && <CreateJobDialog onClose={() => setCreateOpen(false)} />}

      {assignJob && (
        <AssignSurveyorDialog
          job={assignJob}
          onClose={() => setAssignJob(null)}
        />
      )}
    </div>
  );
};

export default JobSurveyPage;
