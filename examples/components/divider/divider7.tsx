import { LockIcon } from "lucide-react";
import { Divider } from "@/components/ui/divider";

export default function DividerIconText() {
  return (
    <div className="w-full max-w-sm">
      <Divider>
        <LockIcon />
        Secure checkout
      </Divider>
    </div>
  );
}
