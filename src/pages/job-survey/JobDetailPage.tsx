import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import type { GalleryPhoto } from "../photo-gallery/gallery-data.ts";
import PhotoLightbox from "../photo-gallery/PhotoLightbox.tsx";
import type { ChecklistRow, ContainerDetail } from "./job-detail-data.ts";
import { buildJobContainers } from "./job-detail-data.ts";
import {
  getJobById,
  resubmitUnit,
  reviewUnit,
} from "./job-store.ts";
import { getAssignedSurveyors } from "./job-assignment.ts";
import { JobStatusBadge } from "./JobStatusBadge.tsx";

const cardClass = "rounded-lg border border-line/15 bg-page";

const iconClass = "h-4 w-4";

const ArrowLeftIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="h-3.5 w-3.5"
  >
    <path d="M19 12H5" />
    <path d="m12 19-7-7 7-7" />
  </svg>
);

const BoxIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="m21 8-9-5-9 5 9 5 9-5Z" />
    <path d="M3 8v8l9 5 9-5V8" />
    <path d="M12 13v8" />
  </svg>
);

const CameraIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z" />
    <circle cx="12" cy="13" r="3.5" />
  </svg>
);

const ClockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

const CheckCircleIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </svg>
);

const DropIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z" />
  </svg>
);

const WrenchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={iconClass}
  >
    <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6 2.4-2.4Z" />
  </svg>
);

const ChevronDownIcon = ({ open }: { open: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`h-3.5 w-3.5 transition-transform ${open ? "" : "-rotate-90"}`}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const formatDate = (value: string) => {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
      {label}
    </dt>
    <dd className="mt-1 text-sm text-ink">{value}</dd>
  </div>
);

const ResultBadge = ({ result }: { result: ChecklistRow["result"] }) => {
  const pass = result === "YES" || result === "FIT";

  return (
    <span
      className={`shrink-0 rounded px-1.5 py-0.5 text-[0.6rem] font-semibold ${
        pass ? "bg-pass-soft text-pass" : "bg-fail-soft text-fail"
      }`}
    >
      {result}
    </span>
  );
};

const CardHeader = ({
  icon,
  tone,
  title,
  description,
  aside,
}: {
  icon: React.ReactNode;
  tone: string;
  title: string;
  description: string;
  aside?: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-3 border-b border-line/10 px-5 py-4">
    <div className="flex items-start gap-3">
      <span
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}
      >
        {icon}
      </span>
      <div>
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
      </div>
    </div>
    {aside}
  </div>
);

const DetailSection = ({
  title,
  icon,
  tone,
  open,
  onToggle,
  aside,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  tone: string;
  open: boolean;
  onToggle: () => void;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="overflow-hidden rounded-lg border border-line/15">
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className="flex w-full items-center gap-2 px-3 py-2.5 text-left transition-colors hover:bg-surface/60"
    >
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${tone}`}
      >
        {icon}
      </span>
      <h4 className="min-w-0 flex-1 truncate text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">
        {title}
      </h4>
      {aside}
      <span className="shrink-0 text-ink-muted">
        <ChevronDownIcon open={open} />
      </span>
    </button>

    {open ? <div className="border-t border-line/10 p-3">{children}</div> : null}
  </section>
);

const ChecklistSection = ({
  title,
  rows,
  icon,
  tone,
  open,
  onToggle,
}: {
  title: string;
  rows: ChecklistRow[];
  icon: React.ReactNode;
  tone: string;
  open: boolean;
  onToggle: () => void;
}) => {
  const passCount = rows.filter(
    (row) => row.result === "YES" || row.result === "FIT",
  ).length;

  return (
    <DetailSection
      title={title}
      icon={icon}
      tone={tone}
      open={open}
      onToggle={onToggle}
      aside={
        <span className="shrink-0 text-[0.62rem] font-semibold text-ink-muted">
          {passCount}/{rows.length}
        </span>
      }
    >
      <ul className="grid gap-px overflow-hidden rounded-md border border-line/10 bg-line/10 xl:grid-cols-2">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex items-start justify-between gap-3 bg-page px-3 py-2"
          >
            <div className="min-w-0">
              <p className="text-sm text-ink">{row.label}</p>
              {row.remarks ? (
                <p className="mt-0.5 text-xs text-ink-muted">{row.remarks}</p>
              ) : null}
            </div>
            <ResultBadge result={row.result} />
          </li>
        ))}
      </ul>
    </DetailSection>
  );
};

const unitStage = (container: ContainerDetail) => {
  if (container.status === "Completed")
    return { label: "Completed", className: "bg-pass-soft text-pass" };
  if (container.approvedAt)
    return { label: "Approved", className: "bg-pass-soft text-pass" };
  if (container.revisionNote)
    return {
      label: "Revision",
      className: "bg-fail-soft text-fail",
    };
  if (container.status === "Needs Review")
    return { label: "Needs Review", className: "bg-warn-soft text-warn" };
  if (!container.surveyor)
    return { label: "Pending", className: "bg-surface text-ink-muted" };

  return container.acceptedAt
    ? { label: "Accepted", className: "bg-pass-soft text-pass" }
    : { label: "Waiting", className: "bg-warn-soft text-warn" };
};

const JobDetailPage = () => {
  const { jobId } = useParams();
  const [storeVersion, setStoreVersion] = useState(0);
  const job = useMemo(() => {
    // storeVersion is read so a reviewer action re-runs this lookup.
    void storeVersion;
    return getJobById(Number(jobId));
  }, [jobId, storeVersion]);
  const containers = useMemo(
    () => (job ? buildJobContainers(job) : []),
    [job],
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [closedSections, setClosedSections] = useState<Record<string, boolean>>(
    {
      equipment: true,
      exterior: true,
      interior: true,
      valves: true,
      seals: true,
    },
  );
  const [revisionTarget, setRevisionTarget] = useState<string | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [approveTarget, setApproveTarget] = useState<string | null>(null);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!revisionTarget && !approveTarget) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRevisionTarget(null);
        setApproveTarget(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [revisionTarget, approveTarget]);

  if (!job) {
    return (
      <div className="space-y-4">
        <Link
          to="/job-survey"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeftIcon />
          Back to job survey
        </Link>

        <div className={`${cardClass} px-6 py-14 text-center`}>
          <p className="text-sm font-semibold text-ink">Job not found</p>
          <p className="mt-1 text-sm text-ink-muted">
            It may have been created in a previous session.
          </p>
        </div>
      </div>
    );
  }

  const activeIndex = Math.min(selectedIndex, containers.length - 1);
  const selected = containers[activeIndex] ?? null;
  const submitted = job.units > 0 && job.completedUnits >= job.units;
  const needsReview = job.status === "Needs Review";
  const progressBanner =
    job.status === "Completed"
      ? {
          title: "Certificate issued",
          body: "This job is complete and ready for billing.",
          icon: <CheckCircleIcon />,
        }
      : job.status === "Needs Review"
        ? {
            title: "Awaiting review",
            body: "Verify the checklist, seals and photos before issuing the CLC.",
            icon: <ClockIcon />,
          }
        : job.status === "In Progress"
          ? {
              title: "In progress",
              body: "Surveyors have confirmed the assignment and are working on this job.",
              icon: <ClockIcon />,
            }
          : job.status === "Assigned"
            ? {
                title: "Waiting for surveyor confirmation",
                body: "Assigned surveyors confirm the job from the mobile app before work starts.",
                icon: <ClockIcon />,
              }
            : {
                title: "Not assigned yet",
                body: "Assign a surveyor to every unit before this job can start.",
                icon: <ClockIcon />,
              };
  const surveyorNames = getAssignedSurveyors(job);
  const surveyorSummary =
    surveyorNames.length === 0
      ? "Unassigned"
      : surveyorNames.length === 1
        ? surveyorNames[0]
        : `${surveyorNames.length} surveyors`;

  const acceptedUnits = containers.filter((container) => container.acceptedAt);
  const firstAcceptedAt = acceptedUnits
    .map((container) => container.acceptedAt)
    .filter((value): value is string => Boolean(value))
    .sort()[0];

  const approvedUnits = containers.filter((container) => container.approvedAt);
  const firstRevisionAt = containers
    .map((container) => container.revisionRequestedAt)
    .filter((value): value is string => Boolean(value))
    .sort()[0];

  const events = [
    { label: "Job created", at: job.createdAt },
    job.assignedAt
      ? { label: `Assigned to ${surveyorSummary}`, at: job.assignedAt }
      : null,
    firstAcceptedAt
      ? {
          label: `Surveyor accepted ${acceptedUnits.length} of ${containers.length} units`,
          at: firstAcceptedAt,
        }
      : null,
    job.submittedAt
      ? { label: "Submitted for review", at: job.submittedAt }
      : null,
    firstRevisionAt
      ? { label: "Revision requested", at: firstRevisionAt }
      : null,
    job.completedAt
      ? { label: "Certificate issued", at: job.completedAt }
      : null,
  ].filter(Boolean) as { label: string; at: string }[];

  const photos: GalleryPhoto[] = selected?.photos ?? [];

  const sectionIds = ["equipment", "exterior", "interior", "valves", "seals"];
  const sectionOpen = (id: string) => !closedSections[id];
  const toggleSection = (id: string) =>
    setClosedSections((current) => ({ ...current, [id]: !current[id] }));
  const allSectionsClosed = sectionIds.every((id) => closedSections[id]);
  const toggleAllSections = () =>
    setClosedSections(
      allSectionsClosed
        ? {}
        : Object.fromEntries(sectionIds.map((id) => [id, true])),
    );

  const selectUnit = (index: number) => {
    setSelectedIndex(index);
    setLightboxIndex(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const approveUnit = (unitNumber: string) => {
    reviewUnit(job.id, unitNumber, "approve");
    setStoreVersion((version) => version + 1);

    const updated = getJobById(job.id);
    const approvedCount =
      updated?.containers?.filter((container) => container.approvedAt).length ??
      0;

    if (updated?.status === "Completed") {
      toast.success("All units approved — certificate issued");
    } else {
      toast.success(
        `Unit ${unitNumber} approved (${approvedCount} of ${containers.length})`,
      );
    }
  };

  const sendRevision = () => {
    if (!revisionTarget || revisionNote.trim() === "") return;

    reviewUnit(job.id, revisionTarget, "revision", revisionNote);
    setStoreVersion((version) => version + 1);
    toast.success(`Revision requested for ${revisionTarget}`);
    setRevisionTarget(null);
    setRevisionNote("");
  };

  const markResubmitted = (unitNumber: string) => {
    resubmitUnit(job.id, unitNumber);
    setStoreVersion((version) => version + 1);
    toast.success(`${unitNumber} resubmitted for review`);
  };

  const approveRemaining = approveTarget
    ? containers.filter(
        (container) =>
          !container.approvedAt && container.number !== approveTarget,
      ).length
    : 0;
  const approveIssuesCertificate =
    approveTarget !== null && approveRemaining === 0;

  const confirmApprove = () => {
    if (!approveTarget) return;

    approveUnit(approveTarget);
    setApproveTarget(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/job-survey"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeftIcon />
          Back to job survey
        </Link>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                {job.reference}
              </h2>
              <JobStatusBadge status={job.status} />
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              {job.client} · {job.depot}, {job.city}
            </p>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-3 rounded-lg border border-ocean-200 bg-ocean-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-ocean-800/60 dark:bg-ocean-900/25">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100">
            {progressBanner.icon}
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">
              {progressBanner.title}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {progressBanner.body}
            </p>
          </div>
        </div>

        <Link
          to={`/photo-gallery?q=${encodeURIComponent(job.reference)}`}
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Open photos
        </Link>
      </section>

      <dl className={`${cardClass} grid gap-5 p-5 sm:grid-cols-3 xl:grid-cols-5`}>
        <Field label="Client" value={job.client} />
        <Field label="Company" value={job.company ?? "—"} />
        <Field label="Service" value={job.surveyType} />
        <Field label="Order no" value={job.orderNo ?? "—"} />
        <Field
          label="Order date"
          value={formatDate(job.orderDate ?? job.createdAt)}
        />
        <Field label="Depot" value={`${job.depot}, ${job.city}`} />
        <Field label="Survey date" value={job.surveyDate} />
        <Field label="Pickup / due" value={formatDate(job.dueDate)} />
        <Field label="Surveyor" value={surveyorSummary} />
        <Field
          label="Units"
          value={`${job.completedUnits} / ${job.units} surveyed`}
        />
      </dl>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {selected ? (
            <div className="sticky top-16 z-20 w-full min-w-0 rounded-lg border border-line/20 bg-page px-3 py-2 shadow-sm">
              <div className="flex min-w-0 items-center gap-2">
                <div className="relative min-w-0 flex-1">
                  <select
                    id="unit-select"
                    value={activeIndex}
                    onChange={(event) => selectUnit(Number(event.target.value))}
                    aria-label="Select unit"
                    className="h-9 w-full appearance-none rounded-md border border-line/25 bg-page pl-3 pr-10 text-sm font-medium text-ink outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15"
                  >
                    {containers.map((container, index) => (
                      <option key={container.number} value={index}>
                        {container.number} · {unitStage(container).label}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted">
                    <ChevronDownIcon open />
                  </span>
                </div>
              </div>

              <div className="mt-1.5 flex items-center gap-2 px-1">
                <span
                  className={`shrink-0 rounded-md px-2 py-0.5 text-[0.6rem] font-semibold ${unitStage(selected).className}`}
                >
                  {unitStage(selected).label}
                </span>
                <p className="min-w-0 flex-1 truncate text-[0.68rem] text-ink-muted">
                  {selected.type}
                  {selected.surveyor ? ` · ${selected.surveyor}` : ""}
                  {selected.acceptedAt
                    ? ` · accepted ${formatDateTime(selected.acceptedAt)}`
                    : ""}
                </p>
                <span className="shrink-0 text-[0.65rem] text-ink-muted">
                  {activeIndex + 1} / {containers.length}
                </span>
              </div>
            </div>
          ) : null}

          <section
            ref={formRef}
            className={`${cardClass} scroll-mt-40 overflow-hidden`}
          >
            <CardHeader
              icon={<BoxIcon />}
              tone="bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100"
              title="Containers"
              description={`${containers.length} unit${containers.length === 1 ? "" : "s"} in this job · ${acceptedUnits.length} confirmed · ${approvedUnits.length} approved`}
              aside={
                selected ? (
                  <span
                    className={`rounded-md px-2 py-0.5 text-[0.62rem] font-semibold ${unitStage(selected).className}`}
                  >
                    {unitStage(selected).label}
                  </span>
                ) : null
              }
            />

            {selected ? (
              <div className="p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-xs text-ink-muted">
                    {selected.issueCount > 0
                      ? `${selected.issueCount} finding${selected.issueCount === 1 ? "" : "s"}`
                      : "No findings recorded"}
                  </p>
                  <button
                    type="button"
                    onClick={toggleAllSections}
                    className="shrink-0 text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                  >
                    {allSectionsClosed ? "Expand all" : "Collapse all"}
                  </button>
                </div>

                {submitted ? (
                  <div className="space-y-3">
                    <DetailSection
                      title="Equipment data"
                      icon={<BoxIcon />}
                      tone="bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100"
                      open={sectionOpen("equipment")}
                      onToggle={() => toggleSection("equipment")}
                    >
                      <dl className="grid gap-3 rounded-lg border border-line/15 bg-surface/50 p-3 sm:grid-cols-2 xl:grid-cols-3">
                        <Field
                          label="CSC approval no"
                          value={selected.equipment.cscApproval}
                        />
                        <Field
                          label="Date of manufacture"
                          value={selected.equipment.manufactureDate}
                        />
                        <Field
                          label="Last test"
                          value={selected.equipment.lastTest}
                        />
                        <Field
                          label="Max gross weight"
                          value={selected.equipment.maxGross}
                        />
                        <Field
                          label="Payload"
                          value={selected.equipment.payload}
                        />
                        <Field label="Tare" value={selected.equipment.tare} />
                        <Field
                          label="Capacity"
                          value={selected.equipment.capacity}
                        />
                      </dl>
                    </DetailSection>

                    <ChecklistSection
                      title="Exterior — clear of cargo contamination"
                      rows={selected.exterior}
                      icon={<BoxIcon />}
                      tone="bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300"
                      open={sectionOpen("exterior")}
                      onToggle={() => toggleSection("exterior")}
                    />
                    <ChecklistSection
                      title="Interior"
                      rows={selected.interior}
                      icon={<DropIcon />}
                      tone="bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100"
                      open={sectionOpen("interior")}
                      onToggle={() => toggleSection("interior")}
                    />
                    <ChecklistSection
                      title="Valves / fittings"
                      rows={selected.valves}
                      icon={<WrenchIcon />}
                      tone="bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                      open={sectionOpen("valves")}
                      onToggle={() => toggleSection("valves")}
                    />

                    <DetailSection
                      title="Seals & remarks"
                      icon={<WrenchIcon />}
                      tone="bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100"
                      open={sectionOpen("seals")}
                      onToggle={() => toggleSection("seals")}
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-line/15 p-3">
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                        Tank seal numbers
                      </p>
                      <dl className="mt-2 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-ink-muted">Manlid</dt>
                          <dd className="font-mono font-medium text-ink">
                            {selected.seals.manlid}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-ink-muted">Airline</dt>
                          <dd className="font-mono font-medium text-ink">
                            {selected.seals.airline}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="text-ink-muted">Bottom</dt>
                          <dd className="font-mono font-medium text-ink">
                            {selected.seals.bottom}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="rounded-lg border border-line/15 p-3">
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                        Remarks
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink">
                        {selected.remarks}
                      </p>
                      <p className="mt-2 text-xs text-ink-muted">
                        Next cargo:{" "}
                        <span className="font-medium text-ink">
                          {selected.nextCargo}
                        </span>
                      </p>
                    </div>
                      </div>
                    </DetailSection>
                  </div>
                ) : (
                  <p className="mt-4 rounded-lg border border-dashed border-line/25 bg-surface/60 px-4 py-6 text-center text-sm text-ink-muted">
                    {selected.acceptedAt
                      ? "Surveyor has confirmed this unit. The form will appear here once it is submitted."
                      : "This unit has not been submitted for review yet."}
                  </p>
                )}

                {selected.revisionNote ? (
                  <div className="mt-3 rounded-lg border border-fail/30 bg-fail-soft/50 px-3 py-2.5">
                    <p className="text-xs font-semibold text-fail">
                      Revision requested
                      {selected.revisionRequestedAt
                        ? ` · ${formatDateTime(selected.revisionRequestedAt)}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-ink">
                      {selected.revisionNote}
                    </p>
                    <button
                      type="button"
                      onClick={() => markResubmitted(selected.number)}
                      className="mt-2 text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                    >
                      Mark resubmitted (surveyor)
                    </button>
                  </div>
                ) : selected.approvedAt ? (
                  <div className="mt-3 rounded-lg border border-pass/30 bg-pass-soft/40 px-3 py-2.5 text-xs text-ink">
                    <span className="font-semibold text-pass">Approved</span> by
                    Administrator · {formatDateTime(selected.approvedAt)}
                  </div>
                ) : job.status === "Needs Review" ? (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line/15 bg-surface/50 px-3 py-2.5">
                    <p className="text-xs text-ink-muted">
                      Finished checking this unit? Decide before the certificate
                      is issued.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRevisionTarget(selected.number);
                          setRevisionNote("");
                        }}
                        className="inline-flex h-8 items-center justify-center rounded-md border border-line/25 px-3 text-xs font-medium text-ink transition-colors hover:bg-surface"
                      >
                        Request revision
                      </button>
                      <button
                        type="button"
                        onClick={() => setApproveTarget(selected.number)}
                        className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        Approve unit
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>

        <aside className="space-y-4">
          <section className={`${cardClass} overflow-hidden`}>
            <CardHeader
              icon={<CameraIcon />}
              tone="bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300"
              title="Photos"
              description={`${photos.length} photo${photos.length === 1 ? "" : "s"} in this unit.`}
              aside={
                <Link
                  to={`/photo-gallery?q=${encodeURIComponent(selected?.number ?? job.reference)}`}
                  className="text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                >
                  Gallery
                </Link>
              }
            />

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2 p-3">
                {photos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-md border border-line/15 bg-surface"
                  >
                    <img
                      src={photo.thumb}
                      alt={photo.caption}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-1.5 top-1.5 rounded bg-cis-charcoal/65 px-1.5 py-0.5 text-[0.55rem] font-semibold text-white">
                      {photo.category}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="px-5 py-8 text-center text-xs text-ink-muted">
                No photos uploaded for this unit.
              </p>
            )}
          </section>

          <section className={`${cardClass} p-5`}>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100">
                <ClockIcon />
              </span>
              <h3 className="text-sm font-semibold text-ink">Timeline</h3>
            </div>

            <ol className="mt-4 space-y-3">
              {events.map((event) => (
                <li key={event.label} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ocean-400"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink">{event.label}</p>
                    <p className="mt-0.5 text-[0.65rem] text-ink-muted">
                      {formatDateTime(event.at)}
                    </p>
                  </div>
                </li>
              ))}

              {needsReview ? (
                <li className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-600"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink">
                      Awaiting review
                    </p>
                    <p className="mt-0.5 text-[0.65rem] text-ink-muted">
                      Not yet approved
                    </p>
                  </div>
                </li>
              ) : null}
            </ol>
          </section>
        </aside>
      </div>

      {lightboxIndex !== null && photos.length > 0 ? (
        <PhotoLightbox
          photos={photos}
          activeIndex={lightboxIndex}
          onNavigate={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      ) : null}

      {revisionTarget ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            role="presentation"
            onClick={() => setRevisionTarget(null)}
            className="absolute inset-0 bg-cis-charcoal/50 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="revision-title"
            className="relative w-full max-w-md overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
          >
            <header className="border-b border-line/10 px-5 py-4">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Review
              </p>
              <h2
                id="revision-title"
                className="mt-1 text-lg font-semibold tracking-tight text-ink"
              >
                Request revision
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Unit {revisionTarget} goes back to the surveyor. The note is sent
                to the mobile app.
              </p>
            </header>

            <div className="px-5 py-4">
              <label
                htmlFor="revision-note"
                className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted"
              >
                What needs fixing
              </label>
              <textarea
                id="revision-note"
                rows={4}
                autoFocus
                value={revisionNote}
                onChange={(event) => setRevisionNote(event.target.value)}
                placeholder="e.g. Seal photo is unclear, please retake."
                className="mt-1.5 w-full rounded-lg border border-line/25 bg-page px-3 py-2 text-sm text-ink outline-none transition placeholder:text-ink-muted/60 focus:border-focus focus:ring-2 focus:ring-focus/15"
              />
            </div>

            <footer className="flex justify-end gap-2 border-t border-line/10 px-5 py-4">
              <button
                type="button"
                onClick={() => setRevisionTarget(null)}
                className="inline-flex h-9 items-center justify-center rounded-md border border-line/25 px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={sendRevision}
                disabled={revisionNote.trim() === ""}
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send revision request
              </button>
            </footer>
          </div>
        </div>
      ) : null}
      {approveTarget ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            role="presentation"
            onClick={() => setApproveTarget(null)}
            className="absolute inset-0 bg-cis-charcoal/50 backdrop-blur-sm"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approve-title"
            className="relative w-full max-w-md overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
          >
            <header className="border-b border-line/10 px-5 py-4">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Review
              </p>
              <h2
                id="approve-title"
                className="mt-1 text-lg font-semibold tracking-tight text-ink"
              >
                Approve this unit?
              </h2>
            </header>

            <div className="space-y-3 px-5 py-4 text-sm text-ink">
              <p>
                Unit{" "}
                <span className="font-mono font-medium">{approveTarget}</span>{" "}
                will be marked as{" "}
                <span className="font-semibold text-pass">Approved</span> and
                locked from further changes.
              </p>

              {approveIssuesCertificate ? (
                <p className="rounded-lg border border-pass/30 bg-pass-soft/40 px-3 py-2 text-xs text-ink">
                  This is the last unit. The CLC certificate will be issued
                  immediately after you confirm.
                </p>
              ) : (
                <p className="rounded-lg border border-line/15 bg-surface/60 px-3 py-2 text-xs text-ink-muted">
                  The certificate is issued once every unit is approved.{" "}
                  {approveRemaining} unit
                  {approveRemaining === 1 ? "" : "s"} still need
                  {approveRemaining === 1 ? "s" : ""} approval.
                </p>
              )}
            </div>

            <footer className="flex justify-end gap-2 border-t border-line/10 px-5 py-4">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="inline-flex h-9 items-center justify-center rounded-md border border-line/25 px-4 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmApprove}
                className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {approveIssuesCertificate
                  ? "Approve & issue certificate"
                  : "Approve unit"}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default JobDetailPage;
