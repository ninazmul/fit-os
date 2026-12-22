/**
 * Single source of truth for the AI/agent-facing tools NutriBD exposes.
 *
 * The same definitions power:
 *  - WebMCP in-browser registration (`navigator.modelContext.registerTool`)
 *  - the HTTP MCP endpoint at `/api/mcp`
 *  - the published MCP Server Card (`/.well-known/mcp/server-card.json`)
 */

import {
  ACTIVITY_MULTIPLIERS,
  calcBMI,
  calcBMR,
  calcTDEE,
  getBMICategory,
} from "@/lib/health-calculations";
import { SITE_URL } from "@/lib/seo";

export interface McpToolDefinition {
  name: string;
  title: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
}

const CALCULATOR_TABS = {
  bmi: "bmi",
  bmr: "bmr",
  tdee: "tdee",
  bodyfat: "bodyfat",
  idealweight: "idealweight",
} as const;

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: "calculate_bmi",
    title: "Calculate BMI",
    description:
      "Calculate Body Mass Index and its WHO weight category from a height in centimetres and a weight in kilograms.",
    inputSchema: {
      type: "object",
      properties: {
        heightCm: { type: "number", description: "Height in centimetres." },
        weightKg: { type: "number", description: "Weight in kilograms." },
      },
      required: ["heightCm", "weightKg"],
      additionalProperties: false,
    },
  },
  {
    name: "calculate_bmr",
    title: "Calculate BMR",
    description:
      "Calculate Basal Metabolic Rate with the Mifflin-St Jeor equation.",
    inputSchema: {
      type: "object",
      properties: {
        heightCm: { type: "number", description: "Height in centimetres." },
        weightKg: { type: "number", description: "Weight in kilograms." },
        age: { type: "number", description: "Age in years." },
        gender: {
          type: "string",
          enum: ["male", "female", "other"],
          description: "Biological sex used by the equation.",
        },
      },
      required: ["heightCm", "weightKg", "age", "gender"],
      additionalProperties: false,
    },
  },
  {
    name: "calculate_tdee",
    title: "Calculate TDEE",
    description:
      "Calculate Total Daily Energy Expenditure from BMR and a weekly activity level.",
    inputSchema: {
      type: "object",
      properties: {
        heightCm: { type: "number", description: "Height in centimetres." },
        weightKg: { type: "number", description: "Weight in kilograms." },
        age: { type: "number", description: "Age in years." },
        gender: {
          type: "string",
          enum: ["male", "female", "other"],
          description: "Biological sex used by the equation.",
        },
        activityLevel: {
          type: "string",
          enum: Object.keys(ACTIVITY_MULTIPLIERS),
          description: "Weekly activity level.",
        },
      },
      required: ["heightCm", "weightKg", "age", "gender", "activityLevel"],
      additionalProperties: false,
    },
  },
  {
    name: "open_nutribd_calculator",
    title: "Open a NutriBD calculator",
    description:
      "Return the NutriBD URL that deep-links to a specific free health calculator tab.",
    inputSchema: {
      type: "object",
      properties: {
        calculator: {
          type: "string",
          enum: Object.keys(CALCULATOR_TABS),
          description: "Which calculator tab to open.",
        },
      },
      required: ["calculator"],
      additionalProperties: false,
    },
  },
];

function toNumber(value: unknown): number {
  const num = typeof value === "string" ? Number(value) : value;
  return typeof num === "number" && Number.isFinite(num) ? num : NaN;
}

/**
 * Pure, dependency-free execution of any tool declared in `MCP_TOOLS`.
 * Throws a descriptive error when arguments are missing or invalid.
 */
export function runMcpTool(
  name: string,
  args: Record<string, unknown> = {},
): Record<string, unknown> {
  switch (name) {
    case "calculate_bmi": {
      const heightCm = toNumber(args.heightCm);
      const weightKg = toNumber(args.weightKg);
      if (!(heightCm > 0) || !(weightKg > 0)) {
        throw new Error("heightCm and weightKg must be positive numbers.");
      }
      const bmi = calcBMI(weightKg, heightCm);
      const category = getBMICategory(bmi);
      return { bmi, category: category.label, interpretation: category.description };
    }

    case "calculate_bmr": {
      const heightCm = toNumber(args.heightCm);
      const weightKg = toNumber(args.weightKg);
      const age = toNumber(args.age);
      const gender = String(args.gender ?? "");
      if (!(heightCm > 0) || !(weightKg > 0) || !(age > 0)) {
        throw new Error("heightCm, weightKg and age must be positive numbers.");
      }
      if (!["male", "female", "other"].includes(gender)) {
        throw new Error("gender must be one of: male, female, other.");
      }
      return { bmr: calcBMR(weightKg, heightCm, age, gender), unit: "kcal/day" };
    }

    case "calculate_tdee": {
      const bmrResult = runMcpTool("calculate_bmr", args);
      const activityLevel = String(args.activityLevel ?? "");
      if (!ACTIVITY_MULTIPLIERS[activityLevel]) {
        throw new Error(
          `activityLevel must be one of: ${Object.keys(ACTIVITY_MULTIPLIERS).join(", ")}.`,
        );
      }
      const bmr = Number(bmrResult.bmr);
      const tdee = calcTDEE(bmr, activityLevel);
      return {
        bmr,
        tdee,
        unit: "kcal/day",
        activity: ACTIVITY_MULTIPLIERS[activityLevel].label,
      };
    }

    case "open_nutribd_calculator": {
      const calculator = String(args.calculator ?? "");
      if (!(calculator in CALCULATOR_TABS)) {
        throw new Error(
          `calculator must be one of: ${Object.keys(CALCULATOR_TABS).join(", ")}.`,
        );
      }
      return { url: `${SITE_URL}/welcome#calc-${calculator}` };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
