import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";

export default function DividerButton() {
  return (
    <div className="w-full max-w-sm">
      <Divider>
        <Button variant="outline" size="sm" className="rounded-full">
          Show 12 more
          <ChevronDownIcon />
        </Button>
      </Divider>
    </div>
  );
}
