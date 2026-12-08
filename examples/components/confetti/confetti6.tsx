import { ConfettiTrigger } from "@/components/ui/confetti-cannon";

export default function ConfettiSchoolPride() {
  return (
    <ConfettiTrigger
      variant="outline"
      confetti={{ preset: "school-pride", duration: 2500 }}
      colors={["--primary", "--chart-2"]}
    >
      School pride
    </ConfettiTrigger>
  );
}
