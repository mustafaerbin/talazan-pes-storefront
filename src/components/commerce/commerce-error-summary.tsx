import type { FieldErrors } from "react-hook-form";

export function CommerceErrorSummary({
  title = "Lütfen aşağıdaki alanları düzeltin",
  messages,
}: {
  title?: string;
  messages: string[];
}) {
  const unique = [...new Set(messages.filter(Boolean))];
  if (unique.length === 0) return null;
  return (
    <div
      role="alert"
      className="rounded-[var(--radius-card)] border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
    >
      <p className="font-semibold">{title}</p>
      <ul className="mt-2 list-inside list-disc space-y-1">
        {unique.map((msg) => (
          <li key={msg}>{msg}</li>
        ))}
      </ul>
    </div>
  );
}

export function collectErrorMessages(errors: FieldErrors): string[] {
  const out: string[] = [];
  const walk = (node: FieldErrors | undefined) => {
    if (!node) return;
    for (const value of Object.values(node)) {
      if (!value) continue;
      if ("message" in value && typeof value.message === "string") out.push(value.message);
      else if (typeof value === "object") walk(value as FieldErrors);
    }
  };
  walk(errors);
  return out;
}