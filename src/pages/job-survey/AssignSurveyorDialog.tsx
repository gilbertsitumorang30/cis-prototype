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
import { CheckIcon, CloseIcon, SearchIcon } from "./icons.tsx";

const AssignSurveyorDialog = ({
  job,
  onClose,
  onAssign,
}: {
  job: Job;
  onClose: () => void;
  onAssign: (surveyorName: string, unitNumbers: string[]) => void;
}) => {
  const [selected, setSelected] = useState<number | null>(
    () => surveyors.find((surveyor) => surveyor.name === job.surveyor)?.id ?? null,
  );

  const units = job.containers ?? [];
  const [selectedUnits, setSelectedUnits] = useState<string[]>(() =>
    units
      .filter((unit) => !unit.surveyor)
      .map((unit) => unit.number),
  );

  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();
  const visibleSurveyors = surveyors.filter(
    (surveyor) => term === "" || surveyor.name.toLowerCase().includes(term),
  );

  const selectedSurveyor =
    surveyors.find((surveyor) => surveyor.id === selected) ?? null;
  const selectionHidden =
    selectedSurveyor !== null &&
    !visibleSurveyors.some((surveyor) => surveyor.id === selectedSurveyor.id);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleAssign = () => {
    const surveyor = surveyors.find((item) => item.id === selected);
    if (!surveyor || selectedUnits.length === 0) return;

    onAssign(surveyor.name, selectedUnits);
  };

  const allUnitsSelected =
    units.some((unit) => !unit.surveyor) &&
    units
      .filter((unit) => !unit.surveyor)
      .every((unit) => selectedUnits.includes(unit.number));

  const toggleUnit = (unitNumber: string) => {
    const unit = units.find((item) => item.number === unitNumber);
    if (!unit || unit.surveyor) return;

    setSelectedUnits((current) =>
      current.includes(unitNumber)
        ? current.filter((number) => number !== unitNumber)
        : [...current, unitNumber],
    );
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

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className={sectionLabelClass}>Surveyor</h3>
                <span className="max-w-[60%] truncate text-xs font-medium text-ink-muted">
                  {selectedSurveyor ? selectedSurveyor.name : "Select a surveyor"}
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name"
                    aria-label="Search surveyor by name"
                    className="h-9 w-full rounded-lg border border-line/20 bg-page pl-9 pr-3 text-[0.8125rem] font-medium text-ink outline-none transition placeholder:font-normal placeholder:text-ink-muted/60 focus:border-focus focus:ring-2 focus:ring-focus/15"
                  />
                </div>
              </div>

              {selectionHidden && selectedSurveyor ? (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-lg border border-ocean-300 bg-ocean-50 px-3 py-2 dark:border-lime-400/40 dark:bg-lime-500/10">
                  <span className="min-w-0 truncate text-xs font-medium text-ink">
                    {selectedSurveyor.name} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="shrink-0 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
                  >
                    Clear
                  </button>
                </div>
              ) : null}

              <div className="mt-3 space-y-2">
                {visibleSurveyors.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-line/25 bg-page px-4 py-6 text-center">
                    <p className="text-sm font-medium text-ink">No surveyor matches</p>
                    <p className="mt-1 text-xs text-ink-muted">
                      Try a different name.
                    </p>
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      className="mt-3 text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                    >
                      Clear search
                    </button>
                  </div>
                ) : (
                  visibleSurveyors.map((surveyor) => {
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
                            {surveyor.activeJobs} active jobs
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
                  })
                )}
              </div>

              <p className="mt-3 text-xs text-ink-muted">
                Showing {visibleSurveyors.length} of {surveyors.length} surveyors
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className={sectionLabelClass}>Units</h3>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedUnits(
                      allUnitsSelected
                        ? []
                        : units
                            .filter((unit) => !unit.surveyor)
                            .map((unit) => unit.number),
                    )
                  }
                  className="text-xs font-medium text-primary transition-colors hover:underline dark:text-lime-300"
                >
                  {allUnitsSelected ? "Clear all" : "Select unassigned"}
                </button>
              </div>

              <div className="mt-3 max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {units.map((unit) => {
                  const assigned = Boolean(unit.surveyor);
                  const checked = selectedUnits.includes(unit.number);

                  return (
                    <label
                      key={unit.number}
                      className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors ${
                        assigned
                          ? "cursor-not-allowed border-line/10 bg-surface/60"
                          : checked
                            ? "cursor-pointer border-ocean-300 bg-ocean-50/60 dark:border-lime-400/40 dark:bg-lime-500/5"
                            : "cursor-pointer border-line/15 hover:bg-surface"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={assigned}
                        onChange={() => toggleUnit(unit.number)}
                        className="h-4 w-4 shrink-0 accent-ocean-600 disabled:cursor-not-allowed"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-medium text-ink">
                          {unit.number}
                        </span>
                        <span className="block truncate text-[0.7rem] text-ink-muted">
                          {unit.type}
                          {unit.surveyor ? ` · ${unit.surveyor}` : " · Unassigned"}
                        </span>
                      </span>
                      {assigned ? (
                        <span className="shrink-0 rounded-md bg-ocean-100 px-2 py-0.5 text-[0.6rem] font-semibold text-ocean-700 dark:bg-ocean-800/50 dark:text-ocean-100">
                          Assigned
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-ink-muted">
                {selectedUnits.length} of{" "}
                {units.filter((unit) => !unit.surveyor).length} unassigned units
                selected
              </p>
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
            disabled={!selected || selectedUnits.length === 0}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            {selectedUnits.length === 0
              ? "Select units"
              : `Assign ${selectedUnits.length} unit${selectedUnits.length === 1 ? "" : "s"}`}
          </button>
        </footer>
      </div>
    </div>
  );
};

export default AssignSurveyorDialog;
