import { Divider } from "@/components/ui/divider";

export default function DividerEnd() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <p className="text-sm">
        The quarterly report is ready for review. Share it with your team before Friday.
      </p>
      <Divider align="end" contentClassName="text-xs">
        Saved 2 minutes ago
      </Divider>
    </div>
  );
}
