export default function ShimmerTerminal() {
  return (
    <div className="bg-muted/50 w-full max-w-md space-y-1.5 rounded-lg border p-4 font-mono text-xs">
      <p className="text-muted-foreground">$ pnpm deploy --prod</p>
      <p className="text-muted-foreground">✓ Built 128 pages in 18.4s</p>
      <p className="text-muted-foreground">✓ Uploaded static assets</p>
      <p className="shimmer dark:shimmer-color-muted-foreground">
        → Deploying to production…
      </p>
    </div>
  );
}
