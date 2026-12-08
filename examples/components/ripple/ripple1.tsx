import { Button } from "@/components/ui/button";
import { Ripple } from "@/components/ui/ripple";

export default function RippleBasic() {
  return (
    <Button className="relative overflow-hidden">
      <Ripple />
      Click me
    </Button>
  );
}
