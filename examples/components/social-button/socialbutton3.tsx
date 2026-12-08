import {
  SocialButton,
  type SocialProvider,
} from "@/components/ui/social-button";

const providers: SocialProvider[] = [
  "google",
  "apple",
  "github",
  "microsoft",
  "x",
  "facebook",
  "discord",
  "linkedin",
];

export default function SocialButtonBrandColors() {
  return (
    <div className="grid w-full max-w-md gap-2 sm:grid-cols-2">
      {providers.map((provider) => (
        <SocialButton key={provider} provider={provider} variant="brand" />
      ))}
    </div>
  );
}
