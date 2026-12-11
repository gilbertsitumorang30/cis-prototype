import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { ServiceType } from "./job-survey-data.ts";
import {
  clients,
  companies,
  companyServices,
  depots,
  serviceEquipmentTypes,
  surveyors,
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
import { CloseIcon, PlusIcon, TrashIcon } from "./icons.tsx";

interface ContainerRow {
  id: number;
  number: string;
  type: string;
  surveyor: string;
}

export interface NewJobInput {
  company: string;
  service: ServiceType;
  client: string;
  orderNo: string;
  orderDate: string;
  depot: string;
  surveyDate: string;
  pickupDate: string;
  notes: string;
  containers: { number: string; type: string; surveyor: string }[];
}

const equipmentTypesFor = (service: ServiceType) =>
  serviceEquipmentTypes[service] ?? serviceEquipmentTypes.CLC;

const initialContainers: ContainerRow[] = [
  {
    id: 1,
    number: "",
    type: serviceEquipmentTypes.CLC[0],
    surveyor: "",
  },
];

const todayInput = () => new Date().toISOString().slice(0, 10);

const CreateJobDialog = ({
  onClose,
  onCreate,
  onSaveDraft,
}: {
  onClose: () => void;
  onCreate: (input: NewJobInput) => void;
  onSaveDraft: (input: NewJobInput) => void;
}) => {
  const [containers, setContainers] = useState<ContainerRow[]>(initialContainers);
  const [form, setForm] = useState({
    company: "TCSE",
    service: "CLC" as ServiceType,
    client: clients[0],
    orderNo: "",
    orderDate: todayInput(),
    depot: depots[0],
    surveyDate: todayInput(),
    pickupDate: "",
    notes: "",
  });

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleCompanyChange = (company: string) => {
    const allowed = companyServices[company] ?? ["CLC"];
    const service = allowed.includes(form.service) ? form.service : allowed[0];
    const types = equipmentTypesFor(service);

    setForm((previous) => ({ ...previous, company, service }));
    setContainers((previous) =>
      previous.map((container) =>
        types.includes(container.type)
          ? container
          : { ...container, type: types[0] ?? "" },
      ),
    );
  };

  const handleServiceChange = (service: ServiceType) => {
    const types = equipmentTypesFor(service);

    setForm((previous) => ({ ...previous, service }));
    setContainers((previous) =>
      previous.map((container) =>
        types.includes(container.type)
          ? container
          : { ...container, type: types[0] ?? "" },
      ),
    );
  };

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
      {
        id: Date.now(),
        number: "",
        type: equipmentTypesFor(form.service)[0] ?? "",
        surveyor: previous[previous.length - 1]?.surveyor ?? "",
      },
    ]);
  };

  const removeContainer = (id: number) => {
    setContainers((previous) =>
      previous.length > 1 ? previous.filter((row) => row.id !== id) : previous,
    );
  };

  const updateContainer = (
    id: number,
    field: "number" | "type" | "surveyor",
    value: string,
  ) => {
    setContainers((previous) =>
      previous.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const collectUnits = () =>
    containers
      .map((container) => ({
        number: container.number.trim(),
        type: container.type,
        surveyor: container.surveyor,
      }))
      .filter((container) => container.number !== "");

  const hasUnit = containers.some((container) => container.number.trim() !== "");
  const canCreate = hasUnit && form.surveyDate !== "" && form.orderDate !== "";

  const handleCreate = () => {
    const filled = collectUnits();

    if (filled.length === 0) {
      toast.error("Add at least one container or tank number.");
      return;
    }

    if (!form.orderDate) {
      toast.error("Order date is required.");
      return;
    }

    if (!form.surveyDate) {
      toast.error("Survey date is required.");
      return;
    }

    onCreate({ ...form, containers: filled });
  };

  const handleSaveDraft = () => {
    const filled = collectUnits();

    if (filled.length === 0) {
      toast.error("Add at least one container or tank number.");
      return;
    }

    if (!form.surveyDate) {
      toast.error("Survey date is required.");
      return;
    }

    onSaveDraft({
      ...form,
      containers: filled.map((container) => ({ ...container, surveyor: "" })),
    });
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
              Map a client request into a job, choose the service, and add the
              tanks or containers to inspect.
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
                <select
                  id="company"
                  className={inputClass}
                  value={form.company}
                  onChange={(event) =>
                    handleCompanyChange(event.target.value)
                  }
                >
                  {companies.map((company) => (
                    <option key={company}>{company}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="service" className={labelClass}>
                  Service
                </label>
                <select
                  id="service"
                  className={inputClass}
                  value={form.service}
                  onChange={(event) =>
                    handleServiceChange(event.target.value as ServiceType)
                  }
                >
                  {(companyServices[form.company] ?? ["CLC"]).map((service) => (
                    <option key={service}>{service}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="client" className={labelClass}>
                  Client
                </label>
                <select
                  id="client"
                  className={inputClass}
                  value={form.client}
                  onChange={(event) => updateField("client", event.target.value)}
                >
                  {clients.map((client) => (
                    <option key={client}>{client}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="order-no" className={labelClass}>
                  Order no
                </label>
                <input
                  id="order-no"
                  type="text"
                  placeholder="Auto-generated if empty"
                  className={inputClass}
                  value={form.orderNo}
                  onChange={(event) =>
                    updateField("orderNo", event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="order-date" className={labelClass}>
                  Order date
                </label>
                <input
                  id="order-date"
                  type="date"
                  className={inputClass}
                  value={form.orderDate}
                  onChange={(event) =>
                    updateField("orderDate", event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="depot" className={labelClass}>
                  Depot
                </label>
                <select
                  id="depot"
                  className={inputClass}
                  value={form.depot}
                  onChange={(event) => updateField("depot", event.target.value)}
                >
                  {depots.map((depot) => (
                    <option key={depot}>{depot}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="survey-date" className={labelClass}>
                  Survey date
                </label>
                <input
                  id="survey-date"
                  type="date"
                  className={inputClass}
                  value={form.surveyDate}
                  onChange={(event) =>
                    updateField("surveyDate", event.target.value)
                  }
                />
              </div>

              <div>
                <label htmlFor="pickup-date" className={labelClass}>
                  Plan pick-up
                </label>
                <input
                  id="pickup-date"
                  type="date"
                  className={inputClass}
                  value={form.pickupDate}
                  onChange={(event) =>
                    updateField("pickupDate", event.target.value)
                  }
                />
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
                  value={form.notes}
                  onChange={(event) => updateField("notes", event.target.value)}
                />
              </div>
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <h3 className={sectionLabelClass}>
                  {form.service === "CLC" ? "Tanks" : "Containers"}
                </h3>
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
                Add {form.service === "CLC" ? "tank" : "container"}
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

                  <div className="mt-2 grid gap-3 sm:grid-cols-3">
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
                      {equipmentTypesFor(form.service).map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>

                    <select
                      value={container.surveyor}
                      onChange={(event) =>
                        updateContainer(
                          container.id,
                          "surveyor",
                          event.target.value,
                        )
                      }
                      aria-label={`Surveyor for unit ${index + 1}`}
                      className={inputClass}
                    >
                      <option value="">Select surveyor</option>
                      {surveyors.map((surveyor) => (
                        <option key={surveyor.id} value={surveyor.name}>
                          {surveyor.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 text-xs text-ink-muted">
              You can create the job now and assign surveyors later. Use
              “Save as draft” if you want to finish the details in another
              sitting.
            </p>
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
            onClick={handleSaveDraft}
            className={`${secondaryButtonClass} w-full sm:w-auto`}
          >
            Save as draft
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!canCreate}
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
