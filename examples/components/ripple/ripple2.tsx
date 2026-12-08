import { Button } from "@/components/ui/button";
import { Ripple } from "@/components/ui/ripple";

const variants = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "destructive",
] as const;

export default function RippleButtonVariants() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {variants.map((variant) => (
        <Button
          key={variant}
          variant={variant}
          className="relative overflow-hidden capitalize"
        >
          <Ripple />
          {variant}
        </Button>
      ))}
    </div>
  );
}
