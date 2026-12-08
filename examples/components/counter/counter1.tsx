import { Counter } from "@/components/ui/counter";

export default function CounterBasic() {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <Counter from={0} value={12480} className="text-5xl font-semibold tracking-tight" />
      <p className="text-muted-foreground text-sm">Projects shipped this year</p>
    </div>
  );
}
