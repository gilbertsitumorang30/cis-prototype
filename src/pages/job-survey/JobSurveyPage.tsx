import { useState } from "react";
import { toast } from "sonner";
import type { Job, JobStatus } from "./job-survey-data.ts";
import { jobs } from "./job-survey-data.ts";
import { primaryButtonClass } from "./form-styles.ts";
import { PlusIcon, SearchIcon, UserPlusIcon } from "./icons.tsx";
import CreateJobDialog from "./CreateJobDialog.tsx";
import type { NewJobInput } from "./CreateJobDialog.tsx";
import AssignSurveyorDialog from "./AssignSurveyorDialog.tsx";

const depotCities: Record<string, string> = {
  "PT Mitra Jaya Bahari": "Jakarta",
  "PT Duta Permata Enterprise": "Belawan",
  "Kalog Depot": "Palembang",
  "PT Kan Isotank Mandiri": "Belawan",
  "PT AIMS": "Jakarta",
  TRAS: "Jakarta",
};

const cityPrefixes: Record<string, string> = {
  Jakarta: "ID-JKT",
  Belawan: "ID-BLW",
  Palembang: "ID-PLM",
};

const formatSurveyDate = (value: string) => {
  if (!value) return "—";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

/** Keeps created jobs alive while navigating between pages in this session. */
let jobStore: Job[] = jobs;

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
  Unassigned: "bg-cis-gray text-white",
  Assigned: "bg-cis-ocean text-white",
  "In Progress": "bg-lime-800 text-white",
  "Needs Review": "bg-amber-700 text-white",
  Completed: "bg-cis-pass-light text-white",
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
    className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md px-2.5 py-1 text-[0.65rem] font-semibold ${statusStyles[status]}`}
  >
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
  const [jobList, setJobList] = useState<Job[]>(jobStore);

  const handleCreateJob = (input: NewJobInput) => {
    const city = depotCities[input.depot] ?? "Jakarta";
    const prefix = cityPrefixes[city] ?? "ID-JKT";
    const year = input.surveyDate
      ? new Date(`${input.surveyDate}T00:00:00`).getFullYear()
      : new Date().getFullYear();
    const isTsi = input.company === "TSI";
    const pattern = `${prefix}/${isTsi ? `TSI${year}` : `T${year}`}`;
    const digits = isTsi ? 3 : 4;

    const nextSequence =
      jobList.reduce((highest, job) => {
        if (!job.reference.startsWith(pattern)) return highest;
        const sequence = Number(job.reference.slice(pattern.length));
        return Number.isFinite(sequence)
          ? Math.max(highest, sequence)
          : highest;
      }, 0) + 1;

    const reference = `${pattern}${String(nextSequence).padStart(digits, "0")}`;
    const job: Job = {
      id: Date.now(),
      reference,
      client: input.client,
      surveyType: input.containers.some(
        (container) => container.type === "GP Container",
      )
        ? "ONH"
        : "CLC",
      depot: input.depot,
      city,
      units: input.containers.length,
      completedUnits: 0,
      surveyDate: formatSurveyDate(input.surveyDate),
      surveyor: null,
      status: "Unassigned",
      createdAt: new Date().toISOString(),
      assignedAt: null,
      dueDate: input.pickupDate || input.surveyDate,
      submittedAt: null,
      completedAt: null,
      invoiced: false,
      clientReference: input.clientReference.trim() || undefined,
      priority: input.priority,
      notes: input.notes.trim() || undefined,
      containers: input.containers,
    };

    const nextJobs = [job, ...jobList];
    jobStore = nextJobs;
    setJobList(nextJobs);
    setActiveTab("All");
    setQuery("");
    setCreateOpen(false);
    toast.success(`Job ${reference} created`);
  };

  const filteredJobs = jobList.filter((job) => {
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
      ? jobList.length
      : jobList.filter((job) => job.status === tab).length;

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
        <div className="flex flex-wrap gap-1 rounded-lg border border-line/15 bg-surface p-1">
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
                    ? "bg-page text-ink"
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
            className="h-9 w-full rounded-lg border border-line/20 bg-page pl-9 pr-3 text-[0.8125rem] text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-2 focus:ring-focus/15"
          />
        </div>
      </div>

      {filteredJobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line/25 bg-page px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">No jobs found</p>
          <p className="mt-1 text-sm text-ink-muted">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-lg border border-line/15 bg-page xl:block">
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
                className="rounded-lg border border-line/15 bg-page p-4"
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

      {createOpen && (
        <CreateJobDialog
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateJob}
        />
      )}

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
