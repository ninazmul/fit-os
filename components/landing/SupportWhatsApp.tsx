"use client";

import { Dumbbell, Flame, Moon, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useI18n } from "@/components/shared/I18nProvider";
import { cn } from "@/lib/utils";

/** NutriBD personal-coaching line (international format, digits only). */
const WHATSAPP_NUMBER = "8801580845746";

/** WhatsApp brand glyph (third-party brand mark, not an app palette colour). */
function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.941 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.347-.347.52-.52.174-.174.232-.298.347-.497.116-.198.058-.372-.03-.52-.086-.149-.66-1.611-.904-2.207-.24-.578-.487-.5-.667-.51-.174-.008-.372-.01-.57-.01a1.1 1.1 0 0 0-.798.372c-.273.297-1.043 1.018-1.043 2.48 0 1.463 1.068 2.876 1.216 3.074.149.198 2.1 3.207 5.086 4.497.71.306 1.264.489 1.696.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
    </svg>
  );
}

const planItems = [
  { icon: Flame, labelKey: "support.plan.diet" },
  { icon: Dumbbell, labelKey: "support.plan.workout" },
  { icon: Moon, labelKey: "support.plan.sleep" },
];

/**
 * Floating WhatsApp button for the paid personal coaching service.
 * A tap opens a short explainer, then hands off to WhatsApp with a
 * pre-filled message so the visitor never has to type anything.
 */
export default function SupportWhatsApp({
  placement = "default",
}: {
  placement?: "default" | "app";
}) {
  const { t } = useI18n();

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    t("support.waText"),
  )}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={t("support.buttonAria")}
          className={cn(
            "fixed z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 ring-1 ring-black/5 transition-transform hover:scale-105 active:scale-95",
            placement === "app"
              ? "bottom-24 right-4 sm:right-7 md:bottom-8"
              : "bottom-5 right-4 sm:bottom-8 sm:right-7",
          )}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-ping rounded-full bg-[#25D366]/40"
          />
          <WhatsAppGlyph className="relative h-7 w-7" />
        </button>
      </DialogTrigger>

      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-3xl border-border/70 bg-card/95 p-0 shadow-2xl backdrop-blur-2xl">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-linear-to-r from-transparent via-[#25D366] to-transparent"
        />

        <div className="space-y-5 p-5 sm:p-6">
          <DialogHeader className="space-y-3 text-left">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#25D366]/15 text-[#25D366]">
                <WhatsAppGlyph className="h-6 w-6" />
              </span>
              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-base font-black leading-tight text-foreground">
                  {t("support.title")}
                </DialogTitle>
                <DialogDescription className="text-xs leading-relaxed text-muted-foreground">
                  {t("support.desc")}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ul className="grid grid-cols-3 gap-2">
            {planItems.map(({ icon: Icon, labelKey }) => (
              <li
                key={labelKey}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-border/60 bg-muted/40 px-2 py-3 text-center"
              >
                <Icon className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold leading-tight text-foreground">
                  {t(labelKey)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/25 bg-primary/10 px-4 py-3">
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-black text-foreground">
                {t("support.price")}
              </span>
              <span className="text-[11px] font-bold text-muted-foreground">
                {t("support.priceUnit")}
              </span>
            </div>
            <span className="flex items-center gap-1.5 text-[10px] font-bold leading-tight text-primary">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              {t("support.priceNote")}
            </span>
          </div>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-3 text-sm font-black text-white shadow-lg shadow-[#25D366]/25 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <WhatsAppGlyph className="h-5 w-5" />
            {t("support.cta")}
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
