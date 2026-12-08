import { Tilt } from "@/components/ui/tilt";

export default function TiltBasic() {
  return (
    <Tilt className="bg-card text-card-foreground flex size-56 flex-col items-center justify-center gap-2 rounded-2xl border shadow-sm">
      <span className="text-4xl">👋</span>
      <span className="font-medium">Move your pointer</span>
      <span className="text-muted-foreground text-sm">
        The card follows it in 3D
      </span>
    </Tilt>
  );
}
