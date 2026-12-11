import { toast } from "sonner";
import { PlusIcon } from "./icons.tsx";

const ClientsPage = () => (
  <div className="space-y-6">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-ink-muted">
        Manage the client and principal records used by survey jobs.
      </p>

      <button
        type="button"
        onClick={() =>
          toast("Prototype only — client form is not available yet.")
        }
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-[0.8125rem] font-medium text-primary-foreground transition-colors hover:bg-primary-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-focus/20 sm:w-auto"
      >
        <PlusIcon />
        New client
      </button>
    </div>
  </div>
);

export default ClientsPage;
