import { StarIcon } from "lucide-react";
import { Divider } from "@/components/ui/divider";

export default function DividerIcon() {
  return (
    <div className="w-full max-w-sm">
      <Divider aria-hidden="true">
        <StarIcon />
      </Divider>
    </div>
  );
}
