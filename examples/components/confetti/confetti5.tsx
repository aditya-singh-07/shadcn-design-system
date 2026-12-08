import { StarIcon } from "lucide-react";

import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiStars() {
  return (
    <ConfettiTrigger variant="outline" confetti={{ preset: "stars" }}>
      <StarIcon />
      Star shower
    </ConfettiTrigger>
  );
}
