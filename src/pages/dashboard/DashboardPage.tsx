import { Link } from "react-router-dom";
import type { JobStatus } from "../job-survey/job-survey-data.ts";
import {
  formatIdr,
  formatRelative,
  formatUsd,
  getDashboardSummary,
} from "./dashboard-data.ts";
import {
  ActivityIcon,
  AlertTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  ClockIcon,
  ReceiptIcon,
  TrendIcon,
  UserPlusIcon,
} from "./icons.tsx";

const statusStyles: Record<JobStatus, string> = {
  Unassigned: "bg-warn-soft text-warn",
  Assigned:
    "bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100",
  "In Progress":
    "bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300",
  "Needs Review": "bg-warn-soft text-warn",
  Completed: "bg-pass-soft text-pass",
};

const StatusBadge = ({ status }: { status: JobStatus }) => (
  <span
    className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[0.62rem] font-semibold ${statusStyles[status]}`}
  >
    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
    {status}
  </span>
);

const ageLabel = (days: number) =>
  days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"}`;

const severityStyles = {
  overdue: "text-fail",
  waiting: "text-warn",
  unassigned: "text-warn",
} as const;

const SeverityIcon = ({
  severity,
}: {
  severity: keyof typeof severityStyles;
}) => {
  if (severity === "overdue") {
    return <AlertTriangleIcon className="h-3.5 w-3.5 text-fail" />;
  }

  if (severity === "waiting") {
    return <ClockIcon className="h-3.5 w-3.5 text-warn" />;
  }

  return <UserPlusIcon className="h-3.5 w-3.5 text-warn" />;
};

const activityDot: Record<string, string> = {
  created: "bg-ocean-300",
  assigned: "bg-ocean-500",
  submitted: "bg-warn",
  completed: "bg-pass",
};

const DashboardPage = () => {
  const summary = getDashboardSummary();

  const kpis = [
    {
      label: "Awaiting assignment",
      value: summary.awaitingAssignment.count,
      hint:
        summary.awaitingAssignment.count === 0
          ? "Queue is clear"
          : `Oldest waiting ${ageLabel(summary.awaitingAssignment.oldestDays)}`,
      icon: <UserPlusIcon />,
      tone: "bg-warn-soft text-warn",
      bar: "bg-warn",
    },
    {
      label: "In progress",
      value: summary.inProgress.count,
      hint: `${summary.inProgress.completedUnits} of ${summary.inProgress.totalUnits} units surveyed`,
      icon: <ActivityIcon />,
      tone:
        "bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100",
      bar: "bg-ocean-400",
    },
    {
      label: "Awaiting review",
      value: summary.awaitingReview.count,
      hint:
        summary.awaitingReview.count === 0
          ? "Nothing to review"
          : `Oldest waiting ${ageLabel(summary.awaitingReview.oldestDays)}`,
      icon: <ClipboardCheckIcon />,
      tone:
        "bg-lime-100 text-lime-800 dark:bg-lime-500/15 dark:text-lime-300",
      bar: "bg-lime-500",
    },
    {
      label: "Completed this month",
      value: summary.completedThisMonth.count,
      hint: `${summary.completedThisMonth.units} units · ${summary.completedThisMonth.clc} CLC · ${summary.completedThisMonth.testing} Testing`,
      icon: <CheckCircleIcon />,
      tone: "bg-pass-soft text-pass",
      bar: "bg-pass",
    },
  ];

  const trendMax = Math.max(...summary.trend.map((point) => point.count), 1);
  const trendTotal = summary.trend.reduce(
    (total, point) => total + point.count,
    0,
  );
  const monthUnits = summary.completedThisMonth.units;
  const clcShare =
    monthUnits === 0
      ? 0
      : Math.round((summary.completedThisMonth.clcUnits / monthUnits) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Overview
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
            Operational dashboard
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            As of {summary.today} · CLC and periodical testing
          </p>
        </div>

        <Link
          to="/job-survey"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-focus/20"
        >
          Open job survey
          <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="relative overflow-hidden rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line/10"
          >
            <span
              aria-hidden="true"
              className={`absolute inset-x-0 top-0 h-1 ${kpi.bar}`}
            />

            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-ink-muted">
                  {kpi.label}
                </p>
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg shadow-sm ${kpi.tone}`}
                >
                  {kpi.icon}
                </span>
              </div>

              <p className="mt-3 text-3xl font-semibold tracking-tight text-ink">
                {kpi.value}
              </p>

              <p className="mt-1 text-[0.7rem] text-ink-muted">{kpi.hint}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-line/10 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line/10 px-5 py-4">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-warn-soft text-warn">
                <AlertTriangleIcon className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">
                  Needs attention
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Overdue jobs, unassigned work and reviews waiting.
                </p>
              </div>
            </div>
            <span className="rounded-full bg-warn-soft px-2.5 py-1 text-[0.62rem] font-semibold text-warn">
              {summary.attention.length} open
            </span>
          </div>

          {summary.attention.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-muted">
              Everything is up to date.
            </p>
          ) : (
            <ul className="divide-y divide-line/10 px-5">
              {summary.attention.map(({ job, reason, severity, actionLabel }) => (
                <li
                  key={job.id}
                  className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        {job.client}
                      </p>
                      <StatusBadge status={job.status} />
                    </div>
                    <p className="mt-1 truncate text-xs text-ink-muted">
                      {job.reference} · {job.depot}, {job.city}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium ${severityStyles[severity]}`}
                    >
                      <SeverityIcon severity={severity} />
                      {reason}
                    </span>

                    <Link
                      to="/job-survey"
                      className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-ocean-700 transition-colors hover:bg-ocean-50 dark:text-lime-300 dark:hover:bg-lime-500/10"
                    >
                      {actionLabel}
                      <ArrowRightIcon className="h-3 w-3" />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="relative self-start overflow-hidden rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line/10">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-pass"
          />

          <div className="relative">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">This month</h3>
              <p className="mt-0.5 text-xs text-ink-muted">Completion summary.</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-pass-soft text-pass">
              <CheckCircleIcon className="h-4 w-4" />
            </span>
          </div>

          <dl className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">Completed surveys</dt>
              <dd className="font-semibold text-ink">
                {summary.completedThisMonth.count}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">Units surveyed</dt>
              <dd className="font-semibold text-ink">
                {summary.completedThisMonth.units}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">CLC</dt>
              <dd className="font-semibold text-ink">
                {summary.completedThisMonth.clc}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">Periodical testing</dt>
              <dd className="font-semibold text-ink">
                {summary.completedThisMonth.testing}
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-line/10 pt-3">
            <div className="flex items-center justify-between gap-3 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              <span>Units by service</span>
              <span className="font-medium normal-case tracking-normal">
                {summary.completedThisMonth.clcUnits} CLC ·{" "}
                {summary.completedThisMonth.testingUnits} Testing
              </span>
            </div>

            <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-surface ring-1 ring-line/10">
              <span
                aria-hidden="true"
                className="bg-ocean-500 dark:bg-ocean-400"
                style={{ width: `${clcShare}%` }}
              />
              <span
                aria-hidden="true"
                className="bg-lime-500"
                style={{ width: `${100 - clcShare}%` }}
              />
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 text-xs">
              <span className="text-ink-muted">Avg. review turnaround</span>
              <span className="font-semibold text-ink">
                {summary.completedThisMonth.avgTurnaroundHours === null
                  ? "—"
                  : `${summary.completedThisMonth.avgTurnaroundHours}h`}
              </span>
            </div>
          </div>

          <p className="mt-4 border-t border-line/10 pt-3 text-[0.65rem] leading-relaxed text-ink-muted/80">
            Counted from jobs completed between the 1st and today.
          </p>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line/10 lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">
                Surveys by month
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Jobs grouped by survey date, last 6 months.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-[0.62rem] font-medium text-ink-muted ring-1 ring-line/10">
              <TrendIcon className="h-3.5 w-3.5" />
              {trendTotal} jobs
            </span>
          </div>

          <div className="mt-5 grid grid-cols-6 gap-2 sm:gap-4">
            {summary.trend.map((point, index) => {
              const isCurrent = index === summary.trend.length - 1;
              const height =
                point.count === 0
                  ? 0
                  : Math.max(8, Math.round((point.count / trendMax) * 100));

              return (
                <div key={point.key} className="flex flex-col items-center gap-2">
                  <span
                    className={`text-[0.65rem] font-semibold ${
                      isCurrent ? "text-ink" : "text-ink-muted"
                    }`}
                  >
                    {point.count}
                  </span>

                  <div className="flex h-32 w-full items-end rounded-lg bg-ocean-50 dark:bg-ocean-900/40">
                    <div
                      title={`${point.count} jobs in ${point.label}`}
                      style={{ height: `${height}%` }}
                      className={`w-full rounded-lg transition-[height] duration-300 ${
                        isCurrent
                          ? "bg-ocean-600 dark:bg-lime-400"
                          : "bg-ocean-300 dark:bg-ocean-600"
                      }`}
                    />
                  </div>

                  <span
                    className={`text-[0.65rem] ${
                      isCurrent
                        ? "font-semibold text-ink"
                        : "text-ink-muted"
                    }`}
                  >
                    {point.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="relative overflow-hidden rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line/10">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-lime-500"
          />

          <div className="relative">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">Billing</h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Completed work not yet invoiced.
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300">
              <ReceiptIcon className="h-4 w-4" />
            </span>
          </div>

          <p className="mt-4 text-3xl font-semibold tracking-tight text-ink">
            {summary.unbilled.jobs}
          </p>
          <p className="text-[0.7rem] text-ink-muted">
            unbilled completed {summary.unbilled.jobs === 1 ? "job" : "jobs"}
          </p>

          <dl className="mt-4 space-y-2 border-t border-line/10 pt-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">
                CLC · {summary.unbilled.clcUnits} units
              </dt>
              <dd className="font-semibold text-ink">
                {formatIdr(summary.unbilled.clcAmount)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-ink-muted">
                Testing · {summary.unbilled.testingUnits} units
              </dt>
              <dd className="font-semibold text-ink">
                {formatUsd(summary.unbilled.testingAmount)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 border-t border-line/10 pt-3">
            <p className="text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
              Billed this month
            </p>
            <p className="mt-1 text-xs font-medium text-ink">
              {formatIdr(summary.billedThisMonth.clcAmount)} ·{" "}
              {formatUsd(summary.billedThisMonth.testingAmount)}
            </p>
          </div>

          <p className="mt-3 text-[0.62rem] leading-relaxed text-ink-muted/70">
            Rates from the sample invoices: Rp 150,000 per CLC unit, USD 100
            per testing unit.
          </p>
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-line/10">
        <div className="flex items-start gap-3 border-b border-line/10 px-5 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ocean-100 text-ocean-700 dark:bg-ocean-800/60 dark:text-ocean-100">
            <ActivityIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-ink">Recent activity</h3>
            <p className="mt-0.5 text-xs text-ink-muted">
              Latest job and survey events across the pipeline.
            </p>
          </div>
        </div>

        <ul className="grid gap-x-8 px-5 sm:grid-cols-2">
          {summary.activity.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 border-b border-line/10 py-3 last:border-b-0"
            >
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${activityDot[item.kind]}`}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink">{item.title}</p>
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {item.detail}
                </p>
              </div>

              <span className="shrink-0 text-[0.65rem] text-ink-muted/80">
                {formatRelative(item.at)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default DashboardPage;
