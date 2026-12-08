import { GitBranchIcon } from "lucide-react";

import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace";

export default function TraceLineDemo() {
  return (
    <Trace className="max-w-sm">
      <TraceLine>
        <TraceIcon>
          <GitBranchIcon />
        </TraceIcon>
        <TraceTitle>Created branch feat/invoice-reminders</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
