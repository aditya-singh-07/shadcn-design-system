import { Map, MapControls } from "@/components/ui/map";

export default function MapWithControls() {
  return (
    <div className="h-80 w-full max-w-xl overflow-hidden rounded-xl border">
      <Map center={[2.3522, 48.8566]} zoom={12} bearing={-20} pitch={30}>
        <MapControls
          position="top-right"
          showZoom
          showCompass
          showLocate
          showFullscreen
        />
      </Map>
    </div>
  );
}
