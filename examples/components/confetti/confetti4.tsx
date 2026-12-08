import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiFireworks() {
  return (
    <ConfettiTrigger variant="outline" confetti={{ preset: "fireworks" }}>
      Launch fireworks
    </ConfettiTrigger>
  );
}
