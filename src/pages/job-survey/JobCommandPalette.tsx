import { useEffect, useMemo, useRef, useState } from "react";
import type { Job } from "./job-survey-data.ts";
import { getJobSearchValues } from "./job-search.ts";
import { JobStatusBadge } from "./JobStatusBadge.tsx";
import { SearchIcon } from "./icons.tsx";

const MAX_RESULTS = 8;

const JobCommandPalette = ({
  jobs,
  onSelect,
  onClose,
}: {
  jobs: Job[];
  onSelect: (job: Job) => void;
  onClose: () => void;
}) => {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (term === "") return jobs.slice(0, MAX_RESULTS);

    return jobs
      .filter((job) =>
        getJobSearchValues(job).some((value) =>
          value.toLowerCase().includes(term),
        ),
      )
      .slice(0, MAX_RESULTS);
  }, [jobs, query]);

  const activeIndex =
    results.length === 0 ? -1 : Math.min(selected, results.length - 1);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelected((previous) => Math.min(previous + 1, results.length - 1));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelected((previous) => Math.max(previous - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      const job = results[activeIndex];
      if (job) onSelect(job);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search jobs"
      className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[12vh]"
    >
      <div
        role="presentation"
        onClick={onClose}
        className="absolute inset-0 bg-cis-charcoal/50 backdrop-blur-sm"
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl">
        <div className="flex items-center gap-2 border-b border-line/10 px-4">
          <SearchIcon className="h-4 w-4 shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search jobs, containers, clients..."
            aria-label="Search jobs"
            className="h-12 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-muted/60"
          />
          <kbd className="shrink-0 rounded border border-line/20 px-1.5 py-0.5 text-[0.6rem] text-ink-muted">
            Esc
          </kbd>
        </div>

        {results.length > 0 ? (
          <ul className="max-h-80 overflow-y-auto py-1">
            {results.map((job, index) => (
              <li key={job.id}>
                <button
                  type="button"
                  onMouseEnter={() => setSelected(index)}
                  onClick={() => onSelect(job)}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                    index === activeIndex ? "bg-surface" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {job.reference}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {job.client} · {job.depot}, {job.city}
                    </p>
                  </div>
                  <JobStatusBadge status={job.status} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-8 text-center text-sm text-ink-muted">
            No jobs found.
          </p>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-line/10 px-4 py-2 text-[0.65rem] text-ink-muted">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <span>
            {results.length} result{results.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default JobCommandPalette;
