"use client";

import { useEffect } from "react";
import { SignIn, SignUp, useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { authAppearance } from "@/app/(auth)/authAppearance";
import Loading from "@/app/(auth)/loading";

type ClerkAuthFormProps = {
  mode: "sign-in" | "sign-up";
};

export default function ClerkAuthForm({ mode }: ClerkAuthFormProps) {
  const { isLoaded, isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace("/");
  }, [isLoaded, isSignedIn, router]);

  if (!isLoaded || isSignedIn) {
    return <Loading />;
  }

  return mode === "sign-in" ? (
    <SignIn appearance={authAppearance} forceRedirectUrl="/" />
  ) : (
    <SignUp appearance={authAppearance} forceRedirectUrl="/" />
  );
}
