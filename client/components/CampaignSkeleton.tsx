export function CampaignSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm animate-pulse space-y-3">
      <div className="h-5 w-2/3 bg-muted rounded" />
      <div className="h-4 w-full bg-muted rounded" />
      <div className="h-4 w-5/6 bg-muted rounded" />
      <div className="h-3 w-full bg-muted rounded" />
    </div>
  );
}
