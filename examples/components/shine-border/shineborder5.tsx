import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderButton() {
  return (
    <Button variant="outline" size="lg" className="relative">
      <ShineBorder borderWidth={1.5} duration={4} className="-inset-px" />
      Get started
      <ArrowRightIcon />
    </Button>
  );
}
