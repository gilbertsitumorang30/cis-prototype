import type { Job } from "../job-survey/job-survey-data.ts";
import { jobs } from "../job-survey/job-survey-data.ts";

export type AttentionSeverity = "overdue" | "waiting" | "unassigned";

export interface AttentionJob {
  job: Job;
  reason: string;
  severity: AttentionSeverity;
  actionLabel: string;
}

export interface TrendPoint {
  key: string;
  label: string;
  count: number;
}

export interface ActivityItem {
  id: string;
  at: string;
  title: string;
  detail: string;
  kind: "created" | "assigned" | "submitted" | "completed";
}

export interface DashboardSummary {
  awaitingAssignment: { count: number; oldestDays: number };
  inProgress: { count: number; completedUnits: number; totalUnits: number };
  awaitingReview: { count: number; oldestDays: number };
  completedThisMonth: {
    count: number;
    units: number;
    clc: number;
    testing: number;
    clcUnits: number;
    testingUnits: number;
    /** Average hours between submission and completion. */
    avgTurnaroundHours: number | null;
  };
  attention: AttentionJob[];
  trend: TrendPoint[];
  unbilled: {
    jobs: number;
    clcUnits: number;
    testingUnits: number;
    clcAmount: number;
    testingAmount: number;
  };
  billedThisMonth: { clcAmount: number; testingAmount: number };
  activity: ActivityItem[];
  today: string;
}

/** Rates taken from the sample invoices in 01_Dokumen_dan_Proses_Bisnis. */
const CLC_RATE_IDR = 150_000;
const TESTING_RATE_USD = 100;

const DAY_MS = 24 * 60 * 60 * 1000;

const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseIso = (value: string) => new Date(value);

const parseDisplayDate = (value: string) => {
  const [day, month, year] = value.split(" ");
  const monthIndex = monthNames.indexOf(month ?? "");

  return new Date(Number(year), monthIndex < 0 ? 0 : monthIndex, Number(day));
};

const daysSince = (value: string, today: Date) =>
  Math.max(
    0,
    Math.floor((today.getTime() - startOfDay(parseIso(value)).getTime()) / DAY_MS),
  );

const monthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const isInMonth = (value: string | null, reference: Date) =>
  value !== null && monthKey(parseIso(value)) === monthKey(reference);

const plural = (value: number, word: string) =>
  `${value} ${word}${value === 1 ? "" : "s"}`;

const daysLabel = (value: number) =>
  value === 0 ? "today" : plural(value, "day");

const buildAttention = (today: Date): AttentionJob[] => {
  const ranked: { item: AttentionJob; score: number }[] = [];

  for (const job of jobs) {
    if (job.status === "Completed") continue;

    const overdueDays = Math.max(
      0,
      Math.floor(
        (today.getTime() - startOfDay(parseIso(job.dueDate)).getTime()) / DAY_MS,
      ),
    );

    if (overdueDays > 0) {
      ranked.push({
        score: 300 + overdueDays,
        item: {
          job,
          severity: "overdue",
          reason: `Overdue by ${daysLabel(overdueDays)}`,
          actionLabel:
            job.status === "Unassigned"
              ? "Assign"
              : job.status === "Needs Review"
                ? "Review"
                : "Open",
        },
      });
      continue;
    }

    if (job.status === "Unassigned") {
      const waiting = daysSince(job.createdAt, today);
      ranked.push({
        score: 100 + waiting,
        item: {
          job,
          severity: "unassigned",
          reason: `Unassigned for ${daysLabel(waiting)}`,
          actionLabel: "Assign",
        },
      });
      continue;
    }

    if (job.status === "Needs Review" && job.submittedAt) {
      const waiting = daysSince(job.submittedAt, today);
      ranked.push({
        score: 200 + waiting,
        item: {
          job,
          severity: "waiting",
          reason: `Waiting ${daysLabel(waiting)} for review`,
          actionLabel: "Review",
        },
      });
    }
  }

  return ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((entry) => entry.item);
};

const buildTrend = (today: Date): TrendPoint[] =>
  Array.from({ length: 6 }, (_, index) => {
    const month = new Date(today.getFullYear(), today.getMonth() - (5 - index), 1);
    const key = monthKey(month);

    return {
      key,
      label: monthNames[month.getMonth()] ?? "",
      count: jobs.filter((job) => monthKey(parseDisplayDate(job.surveyDate)) === key)
        .length,
    };
  });

const buildActivity = (): ActivityItem[] => {
  const items: ActivityItem[] = [];

  for (const job of jobs) {
    const detail = `${job.reference} · ${job.client}`;

    items.push({
      id: `${job.id}-created`,
      at: job.createdAt,
      kind: "created",
      title: "New job created",
      detail,
    });

    if (job.assignedAt && job.surveyor) {
      items.push({
        id: `${job.id}-assigned`,
        at: job.assignedAt,
        kind: "assigned",
        title: `${job.surveyor} assigned`,
        detail,
      });
    }

    if (job.submittedAt) {
      items.push({
        id: `${job.id}-submitted`,
        at: job.submittedAt,
        kind: "submitted",
        title: "Survey submitted for review",
        detail,
      });
    }

    if (job.completedAt) {
      items.push({
        id: `${job.id}-completed`,
        at: job.completedAt,
        kind: "completed",
        title: "Survey completed",
        detail,
      });
    }
  }

  return items
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8);
};

export const getDashboardSummary = (): DashboardSummary => {
  const today = startOfDay(new Date());

  const unassigned = jobs.filter((job) => job.status === "Unassigned");
  const inProgress = jobs.filter((job) => job.status === "In Progress");
  const awaitingReview = jobs.filter((job) => job.status === "Needs Review");
  const completed = jobs.filter((job) => job.status === "Completed");
  const completedThisMonth = completed.filter((job) =>
    isInMonth(job.completedAt, today),
  );
  const unbilled = completed.filter((job) => !job.invoiced);
  const billedThisMonth = completed.filter(
    (job) => job.invoiced && isInMonth(job.completedAt, today),
  );

  const sumUnits = (list: Job[]) =>
    list.reduce((total, job) => total + job.units, 0);

  const amountFor = (list: Job[], type: "CLC" | "Testing") => {
    const units = list
      .filter((job) => job.surveyType === type)
      .reduce((total, job) => total + job.units, 0);

    return type === "CLC" ? units * CLC_RATE_IDR : units * TESTING_RATE_USD;
  };

  const oldestCreated = unassigned.reduce<string | null>(
    (oldest, job) =>
      oldest === null || job.createdAt < oldest ? job.createdAt : oldest,
    null,
  );
  const oldestSubmitted = awaitingReview.reduce<string | null>(
    (oldest, job) =>
      oldest === null || (job.submittedAt ?? "") < oldest
        ? job.submittedAt
        : oldest,
    null,
  );

  const turnaroundSamples = completedThisMonth
    .filter((job) => job.submittedAt !== null && job.completedAt !== null)
    .map(
      (job) =>
        (parseIso(job.completedAt as string).getTime() -
          parseIso(job.submittedAt as string).getTime()) /
        (60 * 60 * 1000),
    );
  const avgTurnaroundHours =
    turnaroundSamples.length === 0
      ? null
      : Math.round(
          turnaroundSamples.reduce((total, hours) => total + hours, 0) /
            turnaroundSamples.length,
        );

  return {
    awaitingAssignment: {
      count: unassigned.length,
      oldestDays: oldestCreated ? daysSince(oldestCreated, today) : 0,
    },
    inProgress: {
      count: inProgress.length,
      completedUnits: inProgress.reduce(
        (total, job) => total + job.completedUnits,
        0,
      ),
      totalUnits: sumUnits(inProgress),
    },
    awaitingReview: {
      count: awaitingReview.length,
      oldestDays: oldestSubmitted ? daysSince(oldestSubmitted, today) : 0,
    },
    completedThisMonth: {
      count: completedThisMonth.length,
      units: sumUnits(completedThisMonth),
      clc: completedThisMonth.filter((job) => job.surveyType === "CLC").length,
      testing: completedThisMonth.filter((job) => job.surveyType === "Testing")
        .length,
      clcUnits: completedThisMonth
        .filter((job) => job.surveyType === "CLC")
        .reduce((total, job) => total + job.units, 0),
      testingUnits: completedThisMonth
        .filter((job) => job.surveyType === "Testing")
        .reduce((total, job) => total + job.units, 0),
      avgTurnaroundHours,
    },
    attention: buildAttention(today),
    trend: buildTrend(today),
    unbilled: {
      jobs: unbilled.length,
      clcUnits: unbilled
        .filter((job) => job.surveyType === "CLC")
        .reduce((total, job) => total + job.units, 0),
      testingUnits: unbilled
        .filter((job) => job.surveyType === "Testing")
        .reduce((total, job) => total + job.units, 0),
      clcAmount: amountFor(unbilled, "CLC"),
      testingAmount: amountFor(unbilled, "Testing"),
    },
    billedThisMonth: {
      clcAmount: amountFor(billedThisMonth, "CLC"),
      testingAmount: amountFor(billedThisMonth, "Testing"),
    },
    activity: buildActivity(),
    today: new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date()),
  };
};

export const formatRelative = (value: string) => {
  const diffMinutes = Math.floor(
    (Date.now() - parseIso(value).getTime()) / (60 * 1000),
  );

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const hours = Math.floor(diffMinutes / 60);
  if (hours < 24) return `${hours}h ago`;

  return `${Math.floor(hours / 24)}d ago`;
};

export const formatIdr = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
