import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiSideCannons() {
  return (
    <ConfettiTrigger variant="outline" confetti={{ preset: "side-cannons" }}>
      Fire side cannons
    </ConfettiTrigger>
  );
}
