import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Job } from "./job-survey-data.ts";
import { surveyors } from "./job-survey-data.ts";
import {
  iconButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionLabelClass,
  textareaClass,
} from "./form-styles.ts";
import { CheckIcon, CloseIcon } from "./icons.tsx";

const AssignSurveyorDialog = ({
  job,
  onClose,
}: {
  job: Job;
  onClose: () => void;
}) => {
  const [selected, setSelected] = useState<number | null>(
    () => surveyors.find((surveyor) => surveyor.name === job.surveyor)?.id ?? null,
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleAssign = () => {
    if (!selected) return;

    onClose();
    toast("Prototype only — surveyor has not been assigned.");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        role="presentation"
        onClick={onClose}
        className="absolute inset-0 bg-cis-charcoal/50 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-surveyor-title"
        className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/10 px-6 py-5">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Operations
            </p>
            <h2
              id="assign-surveyor-title"
              className="mt-1 text-xl font-semibold tracking-tight text-ink"
            >
              Assign surveyor
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Choose who will carry out this job.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={iconButtonClass}
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          <div className="rounded-lg border border-line/15 bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {job.reference}
                </p>
                <p className="mt-0.5 truncate text-xs text-ink-muted">
                  {job.client}
                </p>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div>
                <dt className="text-ink-muted">Depot</dt>
                <dd className="mt-0.5 font-medium text-ink">{job.depot}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Units</dt>
                <dd className="mt-0.5 font-medium text-ink">{job.units}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">Survey date</dt>
                <dd className="mt-0.5 font-medium text-ink">{job.surveyDate}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">City</dt>
                <dd className="mt-0.5 font-medium text-ink">{job.city}</dd>
              </div>
            </dl>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className={sectionLabelClass}>Surveyor</h3>
              <span className="text-xs text-ink-muted">
                {selected ? "1 selected" : "Select a surveyor"}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {surveyors.map((surveyor) => {
                const isSelected = selected === surveyor.id;

                return (
                  <button
                    key={surveyor.id}
                    type="button"
                    onClick={() => setSelected(surveyor.id)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                      isSelected
                        ? "border-ocean-400 bg-ocean-50 dark:border-lime-400/50 dark:bg-lime-500/10"
                        : "border-line/15 hover:bg-surface"
                    }`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-page text-xs font-semibold text-ocean-700 ring-1 ring-line/10 dark:bg-surface dark:text-lime-300">
                      {surveyor.initials}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {surveyor.name}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">
                        {surveyor.location} · {surveyor.activeJobs} active jobs
                      </span>
                    </span>

                    <span
                      className={`shrink-0 rounded-md px-2 py-1 text-[0.62rem] font-semibold ${
                        surveyor.available
                          ? "bg-cis-pass-light text-white"
                          : "bg-amber-700 text-white"
                      }`}
                    >
                      {surveyor.available ? "Available" : "Busy"}
                    </span>

                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-line/30 text-transparent"
                      }`}
                    >
                      <CheckIcon className="h-3 w-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="start-date" className={labelClass}>
                Start date
              </label>
              <input id="start-date" type="date" className={inputClass} />
            </div>

            <div>
              <label htmlFor="due-date" className={labelClass}>
                Due date
              </label>
              <input id="due-date" type="date" className={inputClass} />
            </div>
          </div>

          <div>
            <label htmlFor="assign-note" className={labelClass}>
              Note to surveyor
            </label>
            <textarea
              id="assign-note"
              rows={3}
              placeholder="Add a short briefing for the surveyor..."
              className={textareaClass}
            />
          </div>
        </div>

        <footer className="flex flex-col-reverse gap-2 border-t border-line/10 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className={`${secondaryButtonClass} w-full sm:w-auto`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAssign}
            disabled={!selected}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            Assign surveyor
          </button>
        </footer>
      </div>
    </div>
  );
};

export default AssignSurveyorDialog;
