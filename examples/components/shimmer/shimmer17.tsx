import { BellIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ShimmerStopOnHover() {
  return (
    <Button variant="outline" className="group">
      <BellIcon />
      {/* Fare üzerine gelince ışıltı durur, yazı normal okunur. */}
      <span className="shimmer dark:shimmer-color-muted-foreground group-hover:shimmer-none">
        3 new notifications
      </span>
    </Button>
  );
}
