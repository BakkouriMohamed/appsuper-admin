import type { ActionState } from "@/lib/action-result";
import { cn } from "@/lib/utils";

export function FormMessage({ state }: { state: ActionState }) {
  return (
    <div role="status" aria-live="polite" className={cn(!state && "sr-only")}>
      {state && (
        <p
          className={cn(
            "rounded-lg px-4 py-3 text-sm font-medium",
            state.ok ? "bg-secondary text-primary" : "bg-[#FCEBC8] text-[#6B4300]",
          )}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
