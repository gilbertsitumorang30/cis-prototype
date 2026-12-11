import { useEffect, useState } from "react";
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
import { CloseIcon } from "./icons.tsx";

type UnitAssignment = { unitNumber: string; surveyorName: string };

const AssignSurveyorDialog = ({
  job,
  onClose,
  onAssign,
}: {
  job: Job;
  onClose: () => void;
  onAssign: (assignments: UnitAssignment[]) => void;
}) => {
  const units = job.containers ?? [];
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  const pendingUnits = units.filter((unit) => !unit.surveyor);
  const pendingCount = Object.keys(assignments).length;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const setUnitSurveyor = (unitNumber: string, surveyorName: string) => {
    setAssignments((current) => {
      const next = { ...current };
      if (surveyorName === "") delete next[unitNumber];
      else next[unitNumber] = surveyorName;
      return next;
    });
  };

  const handleAssign = () => {
    const payload: UnitAssignment[] = Object.entries(assignments).map(
      ([unitNumber, surveyorName]) => ({ unitNumber, surveyorName }),
    );

    if (payload.length === 0) return;

    onAssign(payload);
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
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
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
              Pick a surveyor for each unit — one job can be split across several
              people.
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
            <p className="truncate text-sm font-semibold text-ink">
              {job.reference}
            </p>
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              {job.client}
            </p>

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
              <div>
                <dt className="text-ink-muted">Service</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {job.surveyType}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Order no</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {job.orderNo ?? "—"}
                </dd>
              </div>
            </dl>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3">
              <h3 className={sectionLabelClass}>Units</h3>
              <button
                type="button"
                onClick={() => setAssignments({})}
                disabled={pendingCount === 0}
                className="text-xs font-medium text-primary transition-colors hover:underline disabled:cursor-not-allowed disabled:text-ink-muted/50 disabled:no-underline dark:text-lime-300"
              >
                Clear
              </button>
            </div>

            <div className="mt-3 space-y-1.5">
              {units.map((unit) => {
                const assigned = Boolean(unit.surveyor);
                const value = unit.surveyor ?? assignments[unit.number] ?? "";

                return (
                  <div
                    key={unit.number}
                    className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 ${
                      assigned
                        ? "border-line/10 bg-surface/60"
                        : value
                          ? "border-ocean-300 bg-ocean-50/60 dark:border-lime-400/40 dark:bg-lime-500/5"
                          : "border-line/15"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">
                        {unit.number}
                      </span>
                      <span className="block truncate text-xs text-ink-muted">
                        {unit.type}
                        {assigned ? " · locked" : ""}
                      </span>
                    </span>

                    {assigned ? (
                      <span className="shrink-0 rounded-md bg-ocean-100 px-2 py-1 text-[0.62rem] font-semibold text-ocean-700 dark:bg-ocean-800/50 dark:text-ocean-100">
                        {unit.surveyor}
                      </span>
                    ) : (
                      <select
                        aria-label={`Surveyor for unit ${unit.number}`}
                        value={value}
                        onChange={(event) =>
                          setUnitSurveyor(unit.number, event.target.value)
                        }
                        className={`h-9 w-48 shrink-0 rounded-md border bg-page px-2 text-xs outline-none transition focus:border-focus focus:ring-2 focus:ring-focus/15 ${
                          value
                            ? "border-ocean-300 font-medium text-ink dark:border-lime-400/40"
                            : "border-line/25 text-ink-muted"
                        }`}
                      >
                        <option value="">Unassigned</option>
                        {surveyors.map((surveyor) => (
                          <option key={surveyor.id} value={surveyor.name}>
                            {surveyor.name}
                            {surveyor.available ? "" : " (busy)"}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-2 text-xs text-ink-muted">
              {pendingCount} of {pendingUnits.length} unassigned units selected
            </p>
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
            disabled={pendingCount === 0}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            {pendingCount === 0
              ? "Pick a surveyor"
              : `Assign ${pendingCount} unit${pendingCount === 1 ? "" : "s"}`}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default AssignSurveyorDialog;
