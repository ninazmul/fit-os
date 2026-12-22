export const authAppearance = {
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorDanger: "hsl(0, 84%, 60%)",
    colorWarning: "hsl(38, 92%, 50%)",
    colorSuccess: "hsl(var(--primary))",
    borderRadius: "1rem",
    fontFamily: "inherit",
    fontSize: "0.875rem",
  },
  elements: {
    // ── Structure ──
    rootBox: "w-full max-w-full",
    cardBox: "w-full max-w-full",
    card: "w-full max-w-full rounded-3xl !border !border-border/70 !bg-card/80 p-6 shadow-xl shadow-black/5 backdrop-blur-xl dark:shadow-black/25 sm:p-8",

    // ── Header ──
    headerTitle: "text-2xl font-black tracking-tight text-foreground",
    headerSubtitle: "mt-1 text-sm leading-relaxed text-muted-foreground",

    // ── Social login buttons ──
    socialButtonsBlockButton:
      "rounded-2xl border border-border/70 bg-background/70 py-2.5 text-sm font-semibold transition-all hover:border-primary/40 hover:bg-muted/70",
    socialButtonsBlockButtonText: "font-semibold text-sm",

    // ── Form fields ──
    formFieldLabel: "text-xs font-semibold mb-1",
    formFieldInput:
      "rounded-xl border-border/70 bg-background/70 px-3 py-2.5 text-sm text-foreground transition-all placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15",

    // ── Primary CTA ──
    formButtonPrimary:
      "rounded-2xl py-3 text-sm font-bold shadow-md shadow-primary/20 transition-all hover:shadow-lg hover:shadow-primary/25 active:scale-[0.99]",

    // ── Links & actions ──
    footerActionLink: "font-semibold text-primary transition-colors hover:opacity-80",
    identityPreviewEditButton: "font-semibold transition-colors",
    formFieldAction: "text-xs font-semibold transition-colors",

    // ── OTP ──
    otpCodeFieldInput: "rounded-xl text-base font-bold",

    // ── Divider ──
    dividerLine: "bg-border/70",
    dividerText: "text-[10px] font-black uppercase tracking-wider text-muted-foreground",

    // ── Footer ──
    footer: "bg-transparent text-xs text-muted-foreground",
  },
};
