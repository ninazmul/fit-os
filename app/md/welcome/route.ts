import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION_RAW,
} from "@/lib/constants";
import { SITE_URL } from "@/lib/seo";
import { FAQ_ITEMS } from "@/lib/structured-data";

/**
 * Markdown representation of the landing page.
 *
 * Served at `/md/welcome` and also returned when an agent requests `/` or
 * `/welcome` with `Accept: text/markdown` (see `proxy.ts`). Plain markdown cuts
 * token cost dramatically compared to the full HTML page.
 */

const FEATURES = [
  "AI food estimation for Bangladeshi and global meals",
  "Calorie, macro, fiber and water goals tailored to your body",
  "Workout plans and today's-workout checklist with progress sync",
  "Weight, body measurement, sleep and water tracking",
  "Progress analytics and a Gemini-powered AI coach",
];

const CALCULATORS = [
  ["BMI calculator", "Body Mass Index with WHO category", "#calc-bmi"],
  ["BMR calculator", "Mifflin-St Jeor Basal Metabolic Rate", "#calc-bmr"],
  ["TDEE calculator", "Total Daily Energy Expenditure", "#calc-tdee"],
  ["Body fat calculator", "US Navy circumference method", "#calc-bodyfat"],
  ["Ideal weight calculator", "Healthy weight range for your height", "#calc-idealweight"],
];

export function GET() {
  const markdown = [
    `# ${APP_NAME}`,
    "",
    `> ${APP_TAGLINE}. ${APP_DESCRIPTION}`,
    "",
    `${APP_NAME} (version ${APP_VERSION_RAW}) is a free, installable progressive web app for tracking meals, workouts, weight, water and sleep, with free health calculators and AI coaching.`,
    "",
    "## What you get",
    "",
    ...FEATURES.map((feature) => `- ${feature}`),
    "",
    "## Free calculators",
    "",
    ...CALCULATORS.map(
      ([name, description, hash]) => `- [${name}](${SITE_URL}/welcome${hash}): ${description}`,
    ),
    "",
    "## Frequently asked questions",
    "",
    ...FAQ_ITEMS.flatMap((item) => [
      `### ${item.question}`,
      "",
      item.answer,
      "",
    ]),
    "## Pages",
    "",
    `- [Home](${SITE_URL}/welcome)`,
    `- [About](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    `- [Privacy Policy](${SITE_URL}/privacy)`,
    `- [Terms of Service](${SITE_URL}/terms)`,
    "",
    "## Machine-readable",
    "",
    `- [llms.txt](${SITE_URL}/llms.txt)`,
    `- [MCP server card](${SITE_URL}/.well-known/mcp/server-card.json)`,
    `- [Sitemap](${SITE_URL}/sitemap.xml)`,
    "",
  ].join("\n");

  return new Response(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
