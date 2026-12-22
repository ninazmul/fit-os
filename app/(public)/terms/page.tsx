import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { APP_CONTACT, APP_NAME } from "@/lib/constants";
import { buildPublicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPublicPageMetadata("/terms");

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "Acceptance of terms",
    body: [
      `By accessing or using ${APP_NAME}, you agree to these terms. If you do not agree, please do not use the service.`,
    ],
  },
  {
    heading: "The service",
    body: [
      `${APP_NAME} is a free fitness and nutrition platform that provides health calculators, food and calorie logging, workout tracking, progress analytics and AI-assisted estimation and coaching.`,
      "Free features require a free account. Optional one-to-one coaching is a paid service and is billed separately.",
    ],
  },
  {
    heading: "Acceptable use",
    body: [
      "Do not misuse the service: no unlawful activity, no attempts to disrupt or reverse-engineer the platform, no scraping at a rate that degrades service for others, and no uploading of content you do not have the right to share.",
    ],
  },
  {
    heading: "AI estimates and accuracy",
    body: [
      "Calorie, macro and nutrition figures — especially AI food estimates — are best-effort approximations and may be inaccurate. Use them as guidance, not as medical or dietary fact.",
    ],
  },
  {
    heading: "Medical disclaimer",
    body: [
      `${APP_NAME} does not provide medical advice, diagnosis or treatment. Always consult a qualified healthcare professional before changing your diet, exercise or medication, particularly if you have a medical condition, are pregnant, or are under 18.`,
    ],
  },
  {
    heading: "Accounts",
    body: [
      "You are responsible for keeping your account credentials secure and for the activity under your account. You may delete your account at any time from Settings.",
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      `The service is provided "as is" without warranties. To the maximum extent permitted by law, ${APP_NAME} and its creator are not liable for any indirect or consequential loss arising from your use of the service.`,
    ],
  },
  {
    heading: "Changes",
    body: [
      "We may update these terms as the service evolves. Continued use after a change means you accept the updated terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-6">
      <header className="space-y-3">
        <p className="text-[11px] font-black uppercase tracking-wider text-primary">
          Legal
        </p>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          Terms of Service
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          The rules for using {APP_NAME}.
        </p>
      </header>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <p className="text-xs font-medium leading-relaxed text-amber-800 dark:text-amber-200">
          {APP_NAME} is not a medical service. Its figures are estimates for
          general guidance only.
        </p>
      </div>

      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="text-lg font-bold tracking-tight text-foreground">
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p
                key={paragraph}
                className="text-sm leading-relaxed text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>

      <section className="space-y-2 rounded-3xl border border-border/60 bg-card/60 p-5">
        <h2 className="text-lg font-bold tracking-tight text-foreground">
          Questions
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Reach us at{" "}
          <a
            className="font-bold text-primary underline-offset-2 hover:underline"
            href={`mailto:${APP_CONTACT.email}`}
          >
            {APP_CONTACT.email}
          </a>{" "}
          or through the{" "}
          <Link
            className="font-bold text-primary underline-offset-2 hover:underline"
            href="/contact"
          >
            contact page
          </Link>
          .
        </p>
      </section>

      <Link
        href="/welcome"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition-colors hover:text-primary/80"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to home
      </Link>
    </div>
  );
}
