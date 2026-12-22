import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Phone, MessageCircle, ArrowLeft, Clock } from "lucide-react";
import { APP_CONTACT, APP_NAME } from "@/lib/constants";
import { buildPublicPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPublicPageMetadata("/contact");

const CHANNELS = [
  {
    icon: Mail,
    label: "Email support",
    value: APP_CONTACT.email,
    href: `mailto:${APP_CONTACT.email}`,
    note: "Best for account issues, bug reports and feedback.",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: APP_CONTACT.phone,
    href: APP_CONTACT.whatsapp,
    note: "Fastest for personal 1-on-1 diet, workout and sleep coaching.",
  },
  {
    icon: Phone,
    label: "Phone",
    value: APP_CONTACT.phone,
    href: `tel:${APP_CONTACT.phone}`,
    note: "Available during Bangladesh business hours (GMT+6).",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8 py-6">
      <header className="space-y-3">
        <p className="text-[11px] font-black uppercase tracking-wider text-primary">
          Support
        </p>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          Contact {APP_NAME}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Questions, bug reports, partnership requests or coaching — reach the
          team directly through any channel below. We usually reply within one
          business day.
        </p>
      </header>

      <div className="space-y-4">
        {CHANNELS.map(({ icon: Icon, label, value, href, note }) => (
          <a
            key={label}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="flex items-start gap-4 rounded-3xl border border-border/60 bg-card/60 p-5 backdrop-blur-md transition-colors hover:border-primary/40 hover:bg-card"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0 space-y-0.5">
              <span className="block text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                {label}
              </span>
              <span className="block truncate text-base font-bold text-foreground">
                {value}
              </span>
              <span className="block text-xs text-muted-foreground">{note}</span>
            </span>
          </a>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border/50 bg-muted/40 px-4 py-3 text-xs font-medium text-muted-foreground">
        <Clock className="h-4 w-4 shrink-0 text-primary" />
        Support hours: Saturday–Thursday, 10:00–22:00 (GMT+6).
      </div>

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
