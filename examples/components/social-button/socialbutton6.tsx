import { SocialButton } from "@/components/ui/social-button";

export default function SocialButtonSizes() {
  return (
    <div className="flex flex-col items-center gap-3">
      <SocialButton provider="github" size="sm" />
      <SocialButton provider="github" />
      <SocialButton provider="github" size="lg" />
    </div>
  );
}
