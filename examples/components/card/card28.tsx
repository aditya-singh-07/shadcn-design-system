import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardHeaderOnly() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Weekly report</CardTitle>
        <CardDescription>
          A summary of your team activity, sent every Monday.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
