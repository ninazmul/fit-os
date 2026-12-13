import { SignIn } from "@clerk/nextjs";
import { authAppearance } from "../../authAppearance";
import { buildPublicPageMetadata } from "@/lib/seo";

export const metadata = buildPublicPageMetadata("/sign-in");

export default function Page() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/95 p-5 shadow-xl shadow-black/5 backdrop-blur-2xl sm:rounded-[2.5rem] sm:p-8">
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-primary/50 to-transparent opacity-70" />
      <div className="flex w-full min-w-0 justify-center py-1">
        <SignIn appearance={authAppearance} forceRedirectUrl="/" />
      </div>
    </div>
  );
}
