import { PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Ripple } from "@/components/ui/ripple";

export default function RippleFab() {
  return (
    <Button
      size="icon-lg"
      aria-label="Create"
      className="relative size-14 overflow-hidden rounded-full shadow-lg"
    >
      <Ripple centered duration={800} opacity={0.35} />
      <PlusIcon className="size-6" />
    </Button>
  );
}
