import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { APP_CONTACT, APP_NAME } from "@/lib/constants";
import { buildPublicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPublicPageMetadata("/privacy");

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "Information we collect",
    body: [
      "Account details you provide through our authentication provider (name, email address and profile image) so we can identify your account.",
      "Health and fitness data you enter, such as meals, workouts, weight, body measurements, water and sleep logs, nutrition targets and body profile (height, age, gender, activity level).",
      "Content you submit to the AI features, such as a natural-language meal description used to estimate calories.",
      "Basic technical data needed to run the service, such as device and browser type for the installable web app.",
    ],
  },
  {
    heading: "How we use your information",
    body: [
      "To calculate and display your nutrition targets, calorie totals, macros and progress analytics.",
      "To power AI food estimation and coaching, and to sync your data across your devices.",
      "To operate, secure, debug and improve the service. We do not sell your personal data.",
    ],
  },
  {
    heading: "Third-party processors",
    body: [
      "Authentication is handled by Clerk. AI estimation and coaching use Google Gemini. Data is stored in a managed MongoDB database. Advertising on public pages is served by Google AdSense.",
      "Each processor only receives the minimum data needed to perform its function, under its own privacy terms.",
    ],
  },
  {
    heading: "Data retention and your rights",
    body: [
      "Your data is kept while your account is active. You can export everything we hold from Settings → Download My Data, and you can request deletion of your account and data at any time.",
      "To exercise any right, contact us using the details below.",
    ],
  },
  {
    heading: "Children's privacy",
    body: [
      "The service is not directed to children under 13, and we do not knowingly collect their personal data.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We may update this policy as the service evolves. Material changes will be reflected by the updated date on this page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-6">
      <header className="space-y-3">
        <p className="text-[11px] font-black uppercase tracking-wider text-primary">
          Legal
        </p>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          This policy explains what {APP_NAME} collects, why, and the control you
          have over your information.
        </p>
      </header>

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
          Contact us
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          For any privacy request, email{" "}
          <a
            className="font-bold text-primary underline-offset-2 hover:underline"
            href={`mailto:${APP_CONTACT.email}`}
          >
            {APP_CONTACT.email}
          </a>{" "}
          or call{" "}
          <a
            className="font-bold text-primary underline-offset-2 hover:underline"
            href={`tel:${APP_CONTACT.phone}`}
          >
            {APP_CONTACT.phone}
          </a>
          . See the{" "}
          <Link
            className="font-bold text-primary underline-offset-2 hover:underline"
            href="/contact"
          >
            contact page
          </Link>{" "}
          for more ways to reach us.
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
