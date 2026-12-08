import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Divider } from "@/components/ui/divider";

export default function DividerAvatar() {
  return (
    <div className="w-full max-w-sm">
      <Divider>
        <Avatar size="sm">
          <AvatarImage src="https://i.pravatar.cc/150?img=5" alt="Olivia Martin" />
          <AvatarFallback>OM</AvatarFallback>
        </Avatar>
        Olivia joined the thread
      </Divider>
    </div>
  );
}
