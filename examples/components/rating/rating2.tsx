import { Rating } from "@/components/ui/rating";

export default function RatingSizes() {
  return (
    <div className="flex flex-col items-center gap-4">
      <Rating aria-label="Small rating" size="sm" defaultValue={2.5} />
      <Rating aria-label="Default rating" defaultValue={3.5} />
      <Rating aria-label="Large rating" size="lg" defaultValue={4.5} />
    </div>
  );
}
