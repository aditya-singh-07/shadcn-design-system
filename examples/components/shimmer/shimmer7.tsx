export default function ShimmerSpread() {
  return (
    <div className="grid gap-3 text-sm">
      <p className="shimmer shimmer-spread-4 text-muted-foreground">
        Narrow highlight sweeping across the line
      </p>
      <p className="shimmer text-muted-foreground">
        Default highlight sweeping across the line
      </p>
      <p className="shimmer shimmer-spread-24 text-muted-foreground">
        Wide highlight sweeping across the line
      </p>
    </div>
  );
}
