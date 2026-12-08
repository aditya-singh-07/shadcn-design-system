import { SparklesIcon } from "lucide-react";

import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiRealistic() {
  return (
    <ConfettiTrigger variant="outline" confetti={{ preset: "realistic" }}>
      <SparklesIcon />
      Realistic burst
    </ConfettiTrigger>
  );
}
