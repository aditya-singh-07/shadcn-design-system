import { SocialButton } from "@/components/ui/social-button";

export default function SocialButtonSplit() {
  return (
    <div className="grid w-full max-w-xs grid-cols-2 gap-2">
      <SocialButton provider="google">Google</SocialButton>
      <SocialButton provider="apple">Apple</SocialButton>
    </div>
  );
}
