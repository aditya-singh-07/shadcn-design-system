import { Divider } from "@/components/ui/divider";

export default function DividerSectionHeading() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Divider align="start" contentClassName="text-foreground font-medium">
        Account settings
      </Divider>
      <p className="text-muted-foreground text-sm">
        Manage your profile, email address, and connected accounts.
      </p>
    </div>
  );
}
