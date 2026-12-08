import { Divider } from "@/components/ui/divider";

export default function DividerPlain() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="space-y-1">
        <p className="text-sm font-medium">Notifications</p>
        <p className="text-muted-foreground text-sm">Choose what you want to hear about.</p>
      </div>
      <Divider />
      <div className="space-y-1">
        <p className="text-sm font-medium">Privacy</p>
        <p className="text-muted-foreground text-sm">Control who can see your activity.</p>
      </div>
    </div>
  );
}
