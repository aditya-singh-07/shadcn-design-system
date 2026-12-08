import { PartyPopperIcon } from "lucide-react";

import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiBasic() {
  return (
    <ConfettiTrigger confetti={{ announcement: "Confetti" }}>
      <PartyPopperIcon />
      Celebrate
    </ConfettiTrigger>
  );
}
