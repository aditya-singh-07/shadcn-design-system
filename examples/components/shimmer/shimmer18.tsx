export default function ShimmerRtl() {
  return (
    <div className="grid gap-3 text-sm">
      <p dir="ltr" className="shimmer text-muted-foreground">
        Generating response…
      </p>
      <p dir="rtl" className="shimmer text-muted-foreground">
        جارٍ إنشاء الرد…
      </p>
    </div>
  );
}
