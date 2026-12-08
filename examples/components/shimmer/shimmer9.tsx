export default function ShimmerReverse() {
  return (
    <div className="grid gap-3 text-sm">
      <p className="shimmer text-muted-foreground">Uploading to the cloud…</p>
      <p className="shimmer shimmer-reverse text-muted-foreground">
        Downloading to this device…
      </p>
    </div>
  );
}
