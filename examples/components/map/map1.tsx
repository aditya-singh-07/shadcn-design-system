import { Map } from "@/components/ui/map";

export default function MapBasic() {
  return (
    <div className="h-80 w-full max-w-xl overflow-hidden rounded-xl border">
      <Map center={[-0.1276, 51.5072]} zoom={11} />
    </div>
  );
}
