import type { Metadata } from "next";
import ClerkAuthForm from "@/components/shared/ClerkAuthForm";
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
    <div className="relative flex min-h-dvh items-center justify-center overflow-x-hidden bg-transparent px-4 py-10 text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Background Decorative Mesh & Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-40 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-linear-to-br from-primary/15 via-emerald-500/10 to-transparent blur-3xl" />
        <div className="absolute right-[-10%] top-[40%] h-[400px] w-[500px] rounded-full bg-linear-to-bl from-blue-500/10 via-purple-500/10 to-transparent blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] h-[360px] w-[420px] rounded-full bg-linear-to-tr from-emerald-500/10 via-primary/10 to-transparent blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <ClerkAuthForm mode="sign-up" />
      </div>
    </div>
  );
}
