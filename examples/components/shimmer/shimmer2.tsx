import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { Spinner } from "@/components/ui/spinner";

export default function ShimmerThinking() {
  return (
    <Marker role="status" className="w-auto text-sm">
      <MarkerIcon>
        <Spinner className="text-muted-foreground" />
      </MarkerIcon>
      <MarkerContent className="shimmer text-muted-foreground">
        Thinking…
      </MarkerContent>
    </Marker>
  );
}
