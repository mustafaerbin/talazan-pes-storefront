export function BuilderSectionPlaceholder({
  sectionName,
  label,
  actionHint = "Bu bölümü düzenlemek için tıklayın",
}: {
  sectionName?: string;
  label: string;
  actionHint?: string;
}) {
  return (
    <div className="container mx-auto my-6 border border-dashed border-primary/40 bg-muted/30 px-6 py-12 text-center">
      {sectionName ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{sectionName}</p>
      ) : null}
      <p className="mt-2 text-sm font-medium text-foreground">{label}</p>
      <p className="mt-2 text-xs text-muted-foreground">{actionHint}</p>
    </div>
  );
}
