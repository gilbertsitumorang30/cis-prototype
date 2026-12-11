import type { JobStatus } from "./job-survey-data.ts";

const statusStyles: Record<JobStatus, string> = {
  Draft: "bg-cis-gray text-white",
  Assigned: "bg-cis-ocean text-white",
  "In Progress": "bg-lime-800 text-white",
  "Needs Review": "bg-amber-700 text-white",
  Completed: "bg-cis-pass-light text-white",
};

export const JobStatusBadge = ({ status }: { status: JobStatus }) => (
  <span
    className={`inline-flex w-[6.75rem] shrink-0 items-center justify-center whitespace-nowrap rounded-md px-2.5 py-1 text-[0.65rem] font-semibold ${statusStyles[status]}`}
  >
    {status}
  </span>
);
