export default function ShimmerColors() {
  return (
    <div className="grid gap-2 text-sm">
      <p className="shimmer shimmer-color-blue-500/70 text-muted-foreground">
        Syncing your calendar…
      </p>
      <p className="shimmer shimmer-color-violet-500/70 text-muted-foreground">
        Generating ideas…
      </p>
      <p className="shimmer shimmer-color-emerald-500/70 text-muted-foreground">
        Verifying payment…
      </p>
      <p className="shimmer shimmer-color-amber-500/70 text-muted-foreground">
        Rebuilding the index…
      </p>
    </div>
  );
}
