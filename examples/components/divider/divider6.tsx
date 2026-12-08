import { SparklesIcon } from "lucide-react";
import { Divider } from "@/components/ui/divider";

export default function DividerIconBadge() {
  return (
    <div className="w-full max-w-sm">
      <Divider aria-hidden="true">
        <span className="bg-muted flex size-8 items-center justify-center rounded-full border">
          <SparklesIcon />
        </span>
      </Divider>
    </div>
  );
}
