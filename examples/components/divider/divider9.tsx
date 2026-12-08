import { Divider } from "@/components/ui/divider";

export default function DividerDotted() {
  return (
    <div className="w-full max-w-sm">
      <Divider variant="dotted" contentClassName="text-xs">
        End of results
      </Divider>
    </div>
  );
}
