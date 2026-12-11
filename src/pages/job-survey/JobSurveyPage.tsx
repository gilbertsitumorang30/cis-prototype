import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import type { Job, JobStatus } from "./job-survey-data.ts";
import { surveyors } from "./job-survey-data.ts";
import { primaryButtonClass } from "./form-styles.ts";
import { PlusIcon, SearchIcon, UserPlusIcon } from "./icons.tsx";
import CreateJobDialog from "./CreateJobDialog.tsx";
import type { NewJobInput } from "./CreateJobDialog.tsx";
import AssignSurveyorDialog from "./AssignSurveyorDialog.tsx";
import { JobStatusBadge } from "./JobStatusBadge.tsx";
import { addJob, assignUnits, getJobs } from "./job-store.ts";
import {
  getAssignedSurveyors,
  getAssignedUnitCount,
} from "./job-assignment.ts";
import { getJobSearchValues } from "./job-search.ts";
import JobCommandPalette from "./JobCommandPalette.tsx";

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

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const;
const DEFAULT_PAGE_SIZE = PAGE_SIZE_OPTIONS[0];

type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

const filterSelectClass =
  "h-9 rounded-lg border border-line/20 bg-page px-3 text-[0.8125rem] font-medium text-ink outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15";

// Sticky column header: stays visible while only the job list scrolls.
const tableHeadCell =
  "sticky top-0 z-10 bg-surface px-4 py-3 font-semibold shadow-[inset_0_-1px_0_0_color-mix(in_srgb,var(--color-line)_15%,transparent)]";

const tabs = [
  "All",
  "Draft",
  "Assigned",
  "In Progress",
  "Needs Review",
  "Completed",
] as const;

type Tab = (typeof tabs)[number];

const canAssign = (job: Job) => {
  const assignmentAllowed =
    job.status === "Draft" ||
    job.status === "Assigned" ||
    job.status === "In Progress";

  return assignmentAllowed && getAssignedUnitCount(job) < job.units;
};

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
  <JobStatusBadge status={status} />
);

type JobUnit = NonNullable<Job["containers"]>[number];

const SurveyorLabel = ({
  names,
  assignedUnits,
  totalUnits,
  units,
}: {
  names: string[];
  assignedUnits: number;
  totalUnits: number;
  units: JobUnit[];
}) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ top: number; left: number } | null>(
    null,
  );

  useEffect(() => {
    if (!tooltip) return;

    const close = () => setTooltip(null);

    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);

    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [tooltip]);

  const showTooltip = () => {
    const node = triggerRef.current;
    if (!node || names.length < 2) return;

    const rect = node.getBoundingClientRect();
    const width = 288;

    setTooltip({
      top: Math.min(rect.bottom + 8, window.innerHeight - 280),
      left: Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)),
    });
  };

  if (names.length === 0) {
    return (
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-warn/15 text-xs font-semibold text-warn dark:bg-warn/20">
          ?
        </span>
        <span className="truncate text-xs font-medium text-warn">
          Unassigned
        </span>
      </div>
    );
  }

  if (names.length === 1) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocean-100 text-[0.6rem] font-semibold text-ocean-700 dark:bg-lime-500/15 dark:text-lime-300">
          {initials(names[0])}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs text-ink">{names[0]}</span>
          {assignedUnits < totalUnits ? (
            <span className="block text-[0.65rem] text-ink-muted">
              {assignedUnits} of {totalUnits} units
            </span>
          ) : null}
        </span>
      </div>
    );
  }

  return (
    <div
      ref={triggerRef}
      tabIndex={0}
      onMouseEnter={showTooltip}
      onMouseLeave={() => setTooltip(null)}
      onFocus={showTooltip}
      onBlur={() => setTooltip(null)}
      aria-label={`${names.length} surveyors across ${totalUnits} units. Hover or focus to see who works on each unit.`}
      className="flex min-w-0 cursor-help items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-focus/30"
    >
      <span className="flex shrink-0 -space-x-1.5">
        {names.slice(0, 2).map((name) => (
          <span
            key={name}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-ocean-100 text-[0.6rem] font-semibold text-ocean-700 ring-2 ring-page dark:bg-lime-500/15 dark:text-lime-300"
          >
            {initials(name)}
          </span>
        ))}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs text-ink">
          {names.length} surveyors
        </span>
        <span className="block text-[0.65rem] text-ink-muted">
          {assignedUnits} of {totalUnits} units
        </span>
      </span>

      {tooltip
        ? createPortal(
            <div
              role="tooltip"
              style={{ top: tooltip.top, left: tooltip.left }}
              className="fixed z-[65] w-72 rounded-lg border border-line/20 bg-page p-3 shadow-xl"
            >
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                Units &amp; surveyors
              </p>
              <ul className="mt-2 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {units.map((unit) => (
                  <li
                    key={unit.number}
                    className="flex items-baseline justify-between gap-3 text-xs"
                  >
                    <span className="truncate font-medium text-ink">
                      {unit.number}
                    </span>
                    <span
                      className={`shrink-0 ${
                        unit.surveyor ? "text-ink-muted" : "text-warn"
                      }`}
                    >
                      {unit.surveyor ?? "Unassigned"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
};

const JobAction = ({
  job,
  onAssign,
  onView,
}: {
  job: Job;
  onAssign: () => void;
  onView: () => void;
}) => {
  if (canAssign(job)) {
    return (
      <button
        type="button"
        onClick={onAssign}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-ocean-700 transition-colors hover:bg-ocean-50 dark:text-lime-300 dark:hover:bg-lime-500/10"
      >
        <UserPlusIcon className="h-3.5 w-3.5" />
        Assign
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onView}
      className="shrink-0 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
    >
      View
    </button>
  );
};

const JobSurveyPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(false);
  const [assignJob, setAssignJob] = useState<Job | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [jobList, setJobList] = useState<Job[]>(getJobs);

  // "Unassigned" was renamed to "Draft"; keep old links working.
  const rawStatus =
    searchParams.get("status") === "Unassigned"
      ? "Draft"
      : searchParams.get("status");
  const activeTab: Tab = tabs.includes(rawStatus as Tab)
    ? (rawStatus as Tab)
    : "All";

  const clientOptions = useMemo(
    () => [...new Set(jobList.map((job) => job.client))].sort(),
    [jobList],
  );
  const depotOptions = useMemo(
    () => [...new Set(jobList.map((job) => job.depot))].sort(),
    [jobList],
  );
  const surveyorOptions = useMemo(
    () => surveyors.map((surveyor) => surveyor.name),
    [],
  );

  const rawClient = searchParams.get("client") ?? "All";
  const client = clientOptions.includes(rawClient) ? rawClient : "All";
  const rawDepot = searchParams.get("depot") ?? "All";
  const depot = depotOptions.includes(rawDepot) ? rawDepot : "All";
  const rawSurveyor = searchParams.get("surveyor") ?? "All";
  const surveyor = surveyorOptions.includes(rawSurveyor) ? rawSurveyor : "All";
  const query = searchParams.get("q")?.trim() ?? "";

  const [queryInput, setQueryInput] = useState(query);

  // Debounce typing before writing the query into the URL.
  useEffect(() => {
    const current = searchParams.get("q")?.trim() ?? "";
    const next = queryInput.trim();
    if (current === next) return;

    const timer = window.setTimeout(() => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);
          if (next) params.set("q", next);
          else params.delete("q");
          params.delete("page");
          return params;
        },
        { replace: true },
      );
    }, 350);

    return () => window.clearTimeout(timer);
  }, [queryInput, searchParams, setSearchParams]);

  // Ctrl/Cmd + K opens the command palette from anywhere on the page.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const updateFilter = (key: string, value: string) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        if (value === "All" || value === "") params.delete(key);
        else params.set(key, value);
        if (key !== "page") params.delete("page");
        return params;
      },
      { replace: true },
    );
  };

  const goToPage = (next: number) => {
    setSearchParams(
      (previous) => {
        const params = new URLSearchParams(previous);
        if (next <= 1) params.delete("page");
        else params.set("page", String(next));
        return params;
      },
      { replace: true },
    );
  };

  const handlePaletteSelect = (job: Job) => {
    setPaletteOpen(false);

    if (job.status === "Needs Review" || job.status === "Completed") {
      navigate(`/job-survey/${job.id}`);
      return;
    }

    setQueryInput(job.reference);
    setSearchParams(new URLSearchParams({ q: job.reference }), {
      replace: true,
    });
  };

  const clearFilters = () => {
    setQueryInput("");
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const hasFilters =
    activeTab !== "All" ||
    client !== "All" ||
    depot !== "All" ||
    surveyor !== "All" ||
    query !== "" ||
    queryInput.trim() !== "";

  const createJobFromInput = (input: NewJobInput, asDraft: boolean) => {
    const city = depotCities[input.depot] ?? "Jakarta";
    const basePrefix = cityPrefixes[city] ?? "ID-JKT";
    const year = input.surveyDate
      ? new Date(`${input.surveyDate}T00:00:00`).getFullYear()
      : new Date().getFullYear();
    const isTsi = input.company === "TSI";
    const isTcseSg = input.company === "TCSE SG";

    let pattern = "";
    let digits = 4;

    if (input.service === "ONH" || input.service === "ONH + CSC") {
      pattern = `${basePrefix}/T/C-ONH${year}`;
    } else if (input.service === "CSC") {
      pattern = `${basePrefix.replace(/-/g, "")}/CSC${year}`;
    } else {
      const clcPrefix = isTcseSg ? `SG-${basePrefix}` : basePrefix;
      pattern = `${clcPrefix}/${isTsi ? `TSI${year}` : `T${year}`}`;
      digits = isTsi ? 3 : 4;
    }

    const nextSequence =
      jobList.reduce((highest, job) => {
        if (!job.reference.startsWith(pattern)) return highest;
        const sequence = Number(job.reference.slice(pattern.length));
        return Number.isFinite(sequence)
          ? Math.max(highest, sequence)
          : highest;
      }, 0) + 1;

    const reference = `${pattern}${String(nextSequence).padStart(digits, "0")}`;

    const orderYear = input.orderDate
      ? new Date(`${input.orderDate}T00:00:00`).getFullYear()
      : year;
    const orderPrefix = `ORD-${orderYear}-`;
    const nextOrderSequence =
      jobList.reduce((highest, job) => {
        if (!job.orderNo?.startsWith(orderPrefix)) return highest;
        const sequence = Number(job.orderNo.slice(orderPrefix.length));
        return Number.isFinite(sequence)
          ? Math.max(highest, sequence)
          : highest;
      }, 0) + 1;
    const orderNo =
      input.orderNo.trim() ||
      `${orderPrefix}${String(nextOrderSequence).padStart(4, "0")}`;

    const containers = input.containers.map((container) => ({
      number: container.number,
      type: container.type,
      surveyor: asDraft ? null : container.surveyor || null,
    }));
    const assigned = containers.some((container) => container.surveyor);

    const job: Job = {
      id: Date.now(),
      reference,
      company: input.company,
      orderNo,
      orderDate: input.orderDate,
      client: input.client,
      surveyType: input.service,
      depot: input.depot,
      city,
      units: input.containers.length,
      completedUnits: 0,
      surveyDate: formatSurveyDate(input.surveyDate),
      surveyor: null,
      status: "Draft",
      createdAt: new Date().toISOString(),
      assignedAt: assigned ? new Date().toISOString() : null,
      dueDate: input.pickupDate || input.surveyDate,
      submittedAt: null,
      completedAt: null,
      invoiced: false,
      notes: input.notes.trim() || undefined,
      containers,
    };

    addJob(job);
    setJobList(getJobs());
    setQueryInput("");
    setSearchParams(new URLSearchParams(), { replace: true });
    setCreateOpen(false);

    toast.success(
      asDraft
        ? `Draft ${reference} saved — assign surveyors later`
        : assigned
          ? `Job ${reference} created`
          : `Job ${reference} created — assign surveyors later`,
    );
  };

  const handleCreateJob = (input: NewJobInput) =>
    createJobFromInput(input, false);

  const handleSaveDraft = (input: NewJobInput) =>
    createJobFromInput(input, true);

  const handleAssignSurveyor = (
    assignments: { unitNumber: string; surveyorName: string }[],
  ) => {
    if (!assignJob) return;

    const bySurveyor = new Map<string, string[]>();
    assignments.forEach(({ unitNumber, surveyorName }) => {
      bySurveyor.set(surveyorName, [
        ...(bySurveyor.get(surveyorName) ?? []),
        unitNumber,
      ]);
    });

    bySurveyor.forEach((unitNumbers, surveyorName) => {
      assignUnits(assignJob.id, unitNumbers, surveyorName);
    });

    setJobList(getJobs());
    setAssignJob(null);

    const unitLabel =
      assignments.length === 1 ? "1 unit" : `${assignments.length} units`;
    const surveyorLabel =
      bySurveyor.size === 1
        ? [...bySurveyor.keys()][0]
        : `${bySurveyor.size} surveyors`;

    toast.success(
      `${unitLabel} of ${assignJob.reference} assigned to ${surveyorLabel}`,
    );
  };

  const matchesFilters = (job: Job) => {
    if (client !== "All" && job.client !== client) return false;
    if (depot !== "All" && job.depot !== depot) return false;
    if (surveyor !== "All" && !getAssignedSurveyors(job).includes(surveyor))
      return false;
    return true;
  };

  const baseJobs = jobList.filter((job) => {
    if (!matchesFilters(job)) return false;

    const term = query.toLowerCase();
    if (term === "") return true;

    const haystack = getJobSearchValues(job);

    return haystack.some((value) => value.toLowerCase().includes(term));
  });

  const filteredJobs =
    activeTab === "All"
      ? baseJobs
      : baseJobs.filter((job) => job.status === activeTab);

  const rawPerPage = Number(searchParams.get("perPage") ?? DEFAULT_PAGE_SIZE);
  const perPage: PageSize = PAGE_SIZE_OPTIONS.includes(rawPerPage as PageSize)
    ? (rawPerPage as PageSize)
    : DEFAULT_PAGE_SIZE;

  const rawPage = Number(searchParams.get("page") ?? "1");
  const requestedPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / perPage));
  const page = Math.min(requestedPage, totalPages);
  const pageStart = (page - 1) * perPage;
  const pageJobs = filteredJobs.slice(pageStart, pageStart + perPage);

  const countFor = (tab: Tab) =>
    tab === "All"
      ? baseJobs.length
      : baseJobs.filter((job) => job.status === tab).length;

  return (
    <div className="space-y-6 lg:flex lg:h-[calc(100vh-8rem)] lg:flex-col lg:gap-4 lg:space-y-0">
      <div className="space-y-4 border-b border-line/10 pb-4 lg:shrink-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-ink-muted">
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

      <div className="space-y-3">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-1 rounded-lg border border-line/15 bg-surface p-1">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => updateFilter("status", tab)}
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

          <div className="relative w-full xl:w-80">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted/60" />
            <input
              type="search"
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="Search jobs, containers, order no..."
              aria-label="Search jobs"
              className="h-9 w-full rounded-lg border border-line/20 bg-page pl-9 pr-16 text-[0.8125rem] text-ink outline-none transition placeholder:text-ink-muted/50 focus:border-focus focus:ring-2 focus:ring-focus/15"
            />
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open job search palette"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded border border-line/20 bg-surface px-1.5 py-0.5 text-[0.6rem] font-medium text-ink-muted transition-colors hover:text-ink"
            >
              Ctrl K
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={client}
              onChange={(event) => updateFilter("client", event.target.value)}
              aria-label="Filter by client"
              className={filterSelectClass}
            >
              <option value="All">All clients</option>
              {clientOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              value={depot}
              onChange={(event) => updateFilter("depot", event.target.value)}
              aria-label="Filter by depot"
              className={filterSelectClass}
            >
              <option value="All">All depots</option>
              {depotOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>

            <select
              value={surveyor}
              onChange={(event) => updateFilter("surveyor", event.target.value)}
              aria-label="Filter by surveyor"
              className={filterSelectClass}
            >
              <option value="All">All surveyors</option>
              {surveyorOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
            <span>
              Showing{" "}
              <span className="font-semibold text-ink">
                {filteredJobs.length === 0 ? 0 : pageStart + 1}–
                {Math.min(pageStart + perPage, filteredJobs.length)}
              </span>{" "}
              of {filteredJobs.length} jobs
            </span>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="font-medium text-primary transition-colors hover:underline dark:text-lime-300"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>
      </div>

      <div className="lg:min-h-0 lg:flex-1 lg:pr-1">
      {filteredJobs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line/25 bg-page px-6 py-14 text-center">
          <p className="text-sm font-semibold text-ink">
            {hasFilters ? "No jobs match your filters" : "No jobs found"}
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {hasFilters
              ? "Try a different search, client, depot, or surveyor."
              : "Create a job to get started."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 inline-flex h-9 items-center rounded-lg border border-line/20 bg-page px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface"
            >
              Clear filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="hidden rounded-lg border border-line/15 bg-page [scrollbar-width:thin] xl:block xl:max-h-full xl:overflow-y-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="text-[0.65rem] uppercase tracking-[0.12em] text-ink-muted">
                  <th className={tableHeadCell}>Job / Client</th>
                  <th className={tableHeadCell}>Depot</th>
                  <th className={tableHeadCell}>Units</th>
                  <th className={tableHeadCell}>Survey date</th>
                  <th className={tableHeadCell}>Surveyor</th>
                  <th className={tableHeadCell}>Status</th>
                  <th className={`${tableHeadCell} text-right`}>
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line/10">
                {pageJobs.map((job) => {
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
                        <SurveyorLabel
                          names={getAssignedSurveyors(job)}
                          assignedUnits={getAssignedUnitCount(job)}
                          totalUnits={job.units}
                        units={job.containers ?? []}
                        />
                      </td>

                      <td className="px-4 py-3.5">
                        <StatusBadge status={job.status} />
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <JobAction
                          job={job}
                          onAssign={() => setAssignJob(job)}
                          onView={() => navigate(`/job-survey/${job.id}`)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:hidden">
            {pageJobs.map((job) => (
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
                  <SurveyorLabel
                          names={getAssignedSurveyors(job)}
                          assignedUnits={getAssignedUnitCount(job)}
                          totalUnits={job.units}
                        units={job.containers ?? []}
                        />
                  <JobAction
                    job={job}
                    onAssign={() => setAssignJob(job)}
                    onView={() => navigate(`/job-survey/${job.id}`)}
                  />
                </div>
              </div>
            ))}
          </div>

        </>
      )}
      </div>

      {filteredJobs.length > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 lg:shrink-0">
          <label className="flex items-center gap-2 text-xs text-ink-muted">
            Rows per page
            <select
              value={perPage}
              onChange={(event) =>
                updateFilter(
                  "perPage",
                  event.target.value === String(DEFAULT_PAGE_SIZE)
                    ? "All"
                    : event.target.value,
                )
              }
              aria-label="Rows per page"
              className="h-8 rounded-lg border border-line/20 bg-page px-2 text-xs font-medium text-ink outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-ink-muted">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                className="inline-flex h-9 items-center rounded-lg border border-line/20 bg-page px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
                className="inline-flex h-9 items-center rounded-lg border border-line/20 bg-page px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {createOpen && (
        <CreateJobDialog
          onClose={() => setCreateOpen(false)}
          onCreate={handleCreateJob}
          onSaveDraft={handleSaveDraft}
        />
      )}

      {assignJob && (
        <AssignSurveyorDialog
          job={assignJob}
          onClose={() => setAssignJob(null)}
          onAssign={handleAssignSurveyor}
        />
      )}

      {paletteOpen && (
        <JobCommandPalette
          jobs={jobList}
          onSelect={handlePaletteSelect}
          onClose={() => setPaletteOpen(false)}
        />
      )}
    </div>
  );
};

export default JobSurveyPage;
