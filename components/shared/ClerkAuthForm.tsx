"use client";

import { SignIn, SignUp, useAuth } from "@clerk/nextjs";
import { authAppearance } from "@/app/(auth)/authAppearance";
import Loading from "@/app/(auth)/loading";

type ClerkAuthFormProps = {
  mode: "sign-in" | "sign-up";
};

export default function ClerkAuthForm({ mode }: ClerkAuthFormProps) {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <Loading />;
  }

  if (isSignedIn) {
    return null;
  }

  return mode === "sign-in" ? (
    <SignIn appearance={authAppearance} forceRedirectUrl="/" />
  ) : (
    <SignUp appearance={authAppearance} forceRedirectUrl="/" />
  );
}
