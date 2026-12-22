import type { Metadata } from "next";
import { APP_NAME, APP_SITE_URL } from "@/lib/constants";

export const SITE_URL = (
  APP_SITE_URL || "https://nutribd.com"
).replace(/\/$/, "");

export const SITE_NAME = APP_NAME;

export const SEO_KEYWORDS = [
  "NutriBD",
  "nutribd",
  "nutribd.com",
  "AI fitness tracker",
  "free fitness tracker",
  "BMI calculator",
  "BMR calculator",
  "TDEE calculator",
  "body fat calculator",
  "body fat percentage calculator",
  "ideal weight calculator",
  "calorie counter",
  "macro calculator",
  "nutrition tracker",
  "workout tracker",
  "water intake tracker",
  "Bangladeshi food calories",
  "Bangladeshi food nutrition database",
  "online fitness calculator",
  "PWA fitness app",
];

export const publicSeoPages = [
  {
    path: "/welcome",
    title: "NutriBD - Smart AI Fitness & Nutrition Platform",
    description:
      "Use NutriBD for free BMI, BMR, TDEE, body fat calculators, Gemini AI coaching, calorie counter, workout tracker and Bangladeshi food database.",
    priority: 1,
  },
  {
    path: "/sign-in",
    title: "Sign In | NutriBD",
    description:
      "Sign in to your NutriBD dashboard to track calories, workouts, weight, water, sleep and AI-powered health insights.",
    priority: 0.9,
  },
  {
    path: "/about",
    title: "About Us & Donate | NutriBD",
    description:
      "Learn about NutriBD's mission to provide 100% free AI fitness and nutrition intelligence for Bangladesh and worldwide. Support our development and servers.",
    priority: 0.8,
  },
  {
    path: "/contact",
    title: "Contact NutriBD | Support & Coaching",
    description:
      "Contact the NutriBD team by email or WhatsApp for support, feedback, bug reports and personal 1-on-1 diet, workout and sleep coaching.",
    priority: 0.7,
  },
  {
    path: "/privacy",
    title: "Privacy Policy | NutriBD",
    description:
      "How NutriBD collects, uses and protects your health and account data, which third-party processors are used, and the rights you have over your information.",
    priority: 0.5,
  },
  {
    path: "/terms",
    title: "Terms of Service | NutriBD",
    description:
      "The terms for using NutriBD, acceptable use, the medical disclaimer and the limits of the free AI fitness and nutrition service.",
    priority: 0.5,
  },
] as const;

export function buildPublicPageMetadata(
  path: (typeof publicSeoPages)[number]["path"],
): Metadata {
  const page = publicSeoPages.find((item) => item.path === path);

  if (!page) {
    throw new Error(`Missing SEO config for ${path}`);
  }

  return {
    title: page.title,
    description: page.description,
    keywords: SEO_KEYWORDS,
    alternates: {
      canonical: path,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-snippet": -1,
        "max-image-preview": "large",
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      url: `${SITE_URL}${path}`,
      siteName: SITE_NAME,
      title: page.title,
      description: page.description,
      images: [
        {
          url: "/assets/images/logo.png",
          width: 512,
          height: 512,
          alt: `${SITE_NAME} fitness tracker and calculators`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: ["/assets/images/logo.png"],
    },
  };
}
