import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { authAppearance } from "../../authAppearance";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Create a Free ${APP_NAME} Account`,
  description:
    `Create your free ${APP_NAME} account to track workouts, calories, macros, water, sleep, body measurements and fitness calculator results.`,
  alternates: {
    canonical: "/sign-up",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function Page() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-card/95 p-5 shadow-xl shadow-black/5 backdrop-blur-2xl sm:rounded-[2.5rem] sm:p-8">
      <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-primary/50 to-transparent opacity-70" />
      <div className="flex w-full min-w-0 justify-center py-1">
        <SignUp appearance={authAppearance} forceRedirectUrl="/" />
      </div>
    </div>
  );
}
