import { SocialButton } from "@/components/ui/social-button";

export default function SocialButtonPill() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      <SocialButton
        provider="google"
        size="lg"
        className="w-full rounded-full"
      />
      <SocialButton
        provider="apple"
        variant="brand"
        size="lg"
        className="w-full rounded-full"
      />
      <SocialButton
        provider="spotify"
        variant="brand"
        size="lg"
        className="w-full rounded-full"
      />
    </div>
  );
}
