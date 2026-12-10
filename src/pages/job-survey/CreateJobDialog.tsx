import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  clients,
  companies,
  depots,
  equipmentTypes,
  priorities,
} from "./job-survey-data.ts";
import {
  iconButtonClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  sectionLabelClass,
  textareaClass,
} from "./form-styles.ts";
import { CloseIcon, PlusIcon, TrashIcon, UploadIcon } from "./icons.tsx";

interface ContainerRow {
  id: number;
  number: string;
  type: string;
}

const initialContainers: ContainerRow[] = [
  { id: 1, number: "", type: "ISO Tank" },
];

const CreateJobDialog = ({ onClose }: { onClose: () => void }) => {
  const [containers, setContainers] = useState<ContainerRow[]>(initialContainers);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const addContainer = () => {
    setContainers((previous) => [
      ...previous,
      { id: Date.now(), number: "", type: "ISO Tank" },
    ]);
  };

  const removeContainer = (id: number) => {
    setContainers((previous) =>
      previous.length > 1 ? previous.filter((row) => row.id !== id) : previous,
    );
  };

  const updateContainer = (
    id: number,
    field: "number" | "type",
    value: string,
  ) => {
    setContainers((previous) =>
      previous.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const handlePrototypeAction = () => {
    onClose();
    toast("Prototype only — no data has been saved.");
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
        aria-labelledby="create-job-title"
        className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-line/15 bg-page shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/10 px-6 py-5">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-ink-muted">
              Operations
            </p>
            <h2
              id="create-job-title"
              className="mt-1 text-xl font-semibold tracking-tight text-ink"
            >
              Create job
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Set up the job details and the containers to inspect.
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

        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
          <section>
            <h3 className={sectionLabelClass}>Job details</h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="company" className={labelClass}>
                  Company
                </label>
                <select id="company" className={inputClass} defaultValue="TCSE">
                  {companies.map((company) => (
                    <option key={company}>{company}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="client" className={labelClass}>
                  Client
                </label>
                <select id="client" className={inputClass}>
                  {clients.map((client) => (
                    <option key={client}>{client}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reference" className={labelClass}>
                  Client reference
                </label>
                <input
                  id="reference"
                  type="text"
                  placeholder="e.g. HW260900164"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="depot" className={labelClass}>
                  Depot
                </label>
                <select id="depot" className={inputClass}>
                  {depots.map((depot) => (
                    <option key={depot}>{depot}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="priority" className={labelClass}>
                  Priority
                </label>
                <select id="priority" className={inputClass} defaultValue="Normal">
                  {priorities.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="survey-date" className={labelClass}>
                  Survey date
                </label>
                <input id="survey-date" type="date" className={inputClass} />
              </div>

              <div>
                <label htmlFor="pickup-date" className={labelClass}>
                  Plan pick-up
                </label>
                <input id="pickup-date" type="date" className={inputClass} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="notes" className={labelClass}>
                  Notes
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  placeholder="Add instructions or context for the surveyor..."
                  className={textareaClass}
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h3 className={sectionLabelClass}>Containers / tanks</h3>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[0.65rem] font-semibold text-ink-muted ring-1 ring-line/10">
                  {containers.length}{" "}
                  {containers.length === 1 ? "unit" : "units"}
                </span>
              </div>

              <button
                type="button"
                onClick={addContainer}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-dashed border-line/30 px-3 text-xs font-medium text-ink-muted transition-colors hover:border-focus/40 hover:text-ink"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                Add container
              </button>
            </div>

            <div className="mt-3 space-y-3">
              {containers.map((container, index) => (
                <div
                  key={container.id}
                  className="rounded-lg border border-line/15 bg-page p-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Unit {index + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeContainer(container.id)}
                      disabled={containers.length === 1}
                      aria-label={`Remove unit ${index + 1}`}
                      className={`${iconButtonClass} h-8 w-8 disabled:cursor-not-allowed disabled:opacity-40`}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={container.number}
                      onChange={(event) =>
                        updateContainer(container.id, "number", event.target.value)
                      }
                      placeholder="Container / tank number"
                      className={inputClass}
                    />

                    <select
                      value={container.type}
                      onChange={(event) =>
                        updateContainer(container.id, "type", event.target.value)
                      }
                      className={inputClass}
                    >
                      {equipmentTypes.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-ink-muted">
              You can add multiple containers or tanks to a single job.
            </p>
          </section>

          <section>
            <h3 className={sectionLabelClass}>Client instruction</h3>

            <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-line/30 bg-page px-4 py-4 transition-colors hover:border-focus/40 hover:bg-surface">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-page text-ocean-700 ring-1 ring-line/10 dark:text-lime-300">
                <UploadIcon className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">
                  Upload instruction
                </span>
                <span className="block text-xs text-ink-muted">
                  PDF, image, or Excel up to 10 MB
                </span>
              </span>
              <input type="file" className="sr-only" />
            </label>
          </section>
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
            onClick={handlePrototypeAction}
            className={`${secondaryButtonClass} w-full sm:w-auto`}
          >
            Save as draft
          </button>
          <button
            type="button"
            onClick={handlePrototypeAction}
            className={`${primaryButtonClass} w-full sm:w-auto`}
          >
            Create job
          </button>
        </footer>
      </div>
    </div>
  );
};

export default CreateJobDialog;
