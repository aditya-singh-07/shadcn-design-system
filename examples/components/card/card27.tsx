import { Card, CardContent } from "@/components/ui/card";

export default function CardContentOnly() {
  return (
    <Card className="w-full max-w-sm">
      <CardContent>
        <p className="text-muted-foreground">
          Cards group related content. This one uses only CardContent, with no
          header or footer.
        </p>
      </CardContent>
    </Card>
  );
}
