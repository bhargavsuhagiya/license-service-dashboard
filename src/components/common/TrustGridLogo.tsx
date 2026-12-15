import trustGridLogo from "@/assets/logo.svg";
import { cn } from "@/lib/utils";

interface TrustGridLogoProps {
  className?: string;
}

export function TrustGridLogo({ className }: TrustGridLogoProps) {
  return (
    <img
      src={trustGridLogo}
      alt="TrustGrid logo"
      className={cn("h-6 w-6 shrink-0 object-contain", className)}
    />
  );
}
