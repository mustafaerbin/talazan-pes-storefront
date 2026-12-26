import { cn } from "@/lib/utils";

const STEPS = [
  { id: "delivery", label: "Teslimat" },
  { id: "payment", label: "Ödeme" },
] as const;

export type CheckoutProgressStep = "delivery" | "payment";

export function CheckoutProgress({ active }: { active: CheckoutProgressStep }) {
  const activeIndex = STEPS.findIndex((s) => s.id === active);
  return (
    <nav aria-label="Ödeme adımları" className="mb-6">
      <ol className="flex flex-wrap gap-2 sm:gap-4">
        {STEPS.map((step, index) => {
          const done = index < activeIndex;
          const current = step.id === active;
          return (
            <li key={step.id} className="flex items-center gap-2 text-sm">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                  current && "border-primary bg-primary text-primary-foreground",
                  done && !current && "border-primary bg-primary/10 text-primary",
                  !done && !current && "border-border text-muted-foreground",
                )}
                aria-current={current ? "step" : undefined}
              >
                {index + 1}
              </span>
              <span className={cn("font-medium", current ? "text-foreground" : "text-muted-foreground")}>{step.label}</span>
              {index < STEPS.length - 1 && <span className="hidden text-muted-foreground sm:inline" aria-hidden>{"/"}</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}