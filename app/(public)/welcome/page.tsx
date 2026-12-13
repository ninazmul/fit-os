import LandingShell from "@/components/landing/LandingShell";
import { buildPublicPageMetadata } from "@/lib/seo";

export const metadata = buildPublicPageMetadata("/welcome");

export default function WelcomePage() {
  return <LandingShell />;
}
