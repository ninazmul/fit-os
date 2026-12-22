/**
 * JSON-LD structured data for the public surface.
 *
 * Covers several schema.org types so agents can understand the entity
 * (Organization), the site (WebSite), the product (WebApplication), the free
 * tools (ItemList) and the answers visitors ask for (FAQPage).
 */

import {
  APP_CONTACT,
  APP_DESCRIPTION,
  APP_LOGO,
  APP_NAME,
  APP_SAME_AS,
  APP_TAGLINE,
  APP_VERSION_RAW,
} from "@/lib/constants";
import { SITE_URL } from "@/lib/seo";

export const FAQ_ITEMS = [
  {
    question: "What is NutriBD?",
    answer:
      "NutriBD is a free AI-powered fitness and nutrition platform. It tracks meals, workouts, weight, water and sleep, and provides free BMI, BMR, TDEE, body-fat and ideal-weight calculators along with an AI coach.",
  },
  {
    question: "Is NutriBD free to use?",
    answer:
      "Yes. Every calculator, the calorie counter, the workout tracker and AI food estimation are free with no credit card required. Optional one-to-one personal coaching is the only paid service.",
  },
  {
    question: "Does NutriBD understand Bangladeshi food?",
    answer:
      "Yes. NutriBD ships a Bangladeshi food database and household portion sizes such as 1 katori/bati (about 150g), 1 thala of rice (about 250g) and 1 ruti (about 35g), and its AI estimates mixed home-cooked recipes from a plain-language description.",
  },
  {
    question: "Which free calculators does NutriBD offer?",
    answer:
      "BMI, BMR, TDEE, body-fat percentage and ideal-weight calculators. They live on a single page and can be deep-linked from the homepage.",
  },
  {
    question: "Can I install NutriBD on my phone?",
    answer:
      "Yes. NutriBD is an installable progressive web app (PWA) that works offline for installed users, in portrait orientation, on Android, iOS and desktop.",
  },
];

const FREE_CALCULATORS = [
  { name: "BMI Calculator", slug: "bmi" },
  { name: "BMR Calculator", slug: "bmr" },
  { name: "TDEE Calculator", slug: "tdee" },
  { name: "Body Fat Percentage Calculator", slug: "bodyfat" },
  { name: "Ideal Weight Calculator", slug: "idealweight" },
];

export const structuredData = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: APP_NAME,
    alternateName: "NutriBD - AI Fitness & Nutrition",
    url: `${SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      url: `${SITE_URL}${APP_LOGO}`,
      width: 512,
      height: 512,
    },
    description: APP_DESCRIPTION,
    email: APP_CONTACT.email,
    telephone: APP_CONTACT.phone,
    slogan: APP_TAGLINE,
    founder: {
      "@type": "Person",
      name: "N. I. Nazmul",
      url: APP_CONTACT.authorSite,
    },
    sameAs: APP_SAME_AS,
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: APP_CONTACT.email,
        telephone: APP_CONTACT.phone,
        url: `${SITE_URL}/contact`,
        availableLanguage: ["en", "bn"],
      },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: APP_NAME,
    url: `${SITE_URL}/`,
    description: APP_DESCRIPTION,
    inLanguage: ["en", "bn"],
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#app`,
    name: APP_NAME,
    applicationCategory: "HealthApplication",
    applicationSubCategory: "Fitness & Nutrition Tracker",
    operatingSystem: "Android, iOS, Web",
    browserRequirements: "Requires JavaScript and an evergreen browser.",
    softwareVersion: APP_VERSION_RAW,
    description: APP_DESCRIPTION,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "BMI, BMR, TDEE, body-fat and ideal-weight calculators",
      "AI calorie and macro estimation for Bangladeshi meals",
      "Meal, workout, water, weight and sleep tracking",
      "Installable offline progressive web app",
    ],
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/welcome#calculators`,
    name: "Free health and fitness calculators",
    itemListElement: FREE_CALCULATORS.map((calculator, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "WebApplication",
        name: calculator.name,
        url: `${SITE_URL}/welcome#calc-${calculator.slug}`,
        applicationCategory: "HealthApplication",
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/welcome#faq`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  },
];
