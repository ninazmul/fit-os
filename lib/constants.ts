/**
 * Application Branding, Versioning & Global Constants
 * Update values here to reflect across the entire NutriBD application.
 */

// Single source of truth for the app version — update here only.
const VERSION_RAW = "3.7.0";
const VERSION = `v${VERSION_RAW}`;

export const APP_CONFIG = {
  name: "NutriBD",
  version: VERSION,
  versionRaw: VERSION_RAW,
  tagline: "Smart AI Fitness & Nutrition Platform",
  subTagline: "AI-Powered Nutrition & Health Intelligence for Bangladesh",
  description:
    "NutriBD is an AI-powered fitness and nutrition platform with Google Gemini AI coaching, BMI, BMR, TDEE, body fat calculators, calorie counter, workout tracker and Bangladeshi food database.",
  author: {
    name: "RIZMEC",
    url: "https://rizmec.com",
  },
  links: {
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://nutribd.com",
    authorUrl: "https://rizmec.com",
    github: "https://github.com/ninazmul/fit-os.git",
  },
  assets: {
    logo: "/assets/images/logo.png",
    logoAlt: "NutriBD Logo – Smart AI Fitness & Nutrition Platform",
    favicon192: "/assets/icons/icon-192.png",
    favicon512: "/assets/icons/icon-512.png",
    appleTouchIcon: "/assets/icons/apple-touch-icon.png",
  },
  brandPills: {
    badge: VERSION,
    bdBadge: "BD",
    customBadge: "Custom",
  },
} as const;

// Convenient direct exports
export const APP_NAME = APP_CONFIG.name;
export const APP_VERSION = APP_CONFIG.version;
export const APP_VERSION_RAW = APP_CONFIG.versionRaw;
export const APP_TAGLINE = APP_CONFIG.tagline;
export const APP_SUBTAGLINE = APP_CONFIG.subTagline;
export const APP_DESCRIPTION = APP_CONFIG.description;
export const APP_AUTHOR = APP_CONFIG.author.name;
export const APP_AUTHOR_URL = APP_CONFIG.author.url;
export const APP_SITE_URL = APP_CONFIG.links.siteUrl;
export const APP_LOGO = APP_CONFIG.assets.logo;
export const APP_LOGO_ALT = APP_CONFIG.assets.logoAlt;

// Machine-readable contact + profile links (single source for JSON-LD, llms.txt and footers).
export const APP_CONTACT = {
  email: "nazmulsaw@gmail.com",
  phone: "+8801580845746",
  whatsapp: "https://wa.me/8801580845746",
  github: "https://github.com/ninazmul",
  repository: "https://github.com/ninazmul/fit-os",
  authorSite: "https://rizmec.com",
  country: "BD",
} as const;

export const APP_CONTACT_EMAIL = APP_CONTACT.email;
export const APP_CONTACT_PHONE = APP_CONTACT.phone;
export const APP_SAME_AS = [
  APP_CONTACT.github,
  APP_CONTACT.repository,
  APP_CONFIG.author.url,
];

// Set a public or unlisted YouTube playlist URL to show it on the landing and About pages.
export const YOUTUBE_PLAYLIST_URL = "https://youtube.com/playlist?list=PLWMD2ie_lO0I&si=fdvJyLlqEEk6sMBb";
