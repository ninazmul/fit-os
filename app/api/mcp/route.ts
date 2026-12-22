import { NextResponse } from "next/server";
import {
  APP_CONTACT,
  APP_DESCRIPTION,
  APP_NAME,
  APP_VERSION_RAW,
} from "@/lib/constants";
import { SITE_URL } from "@/lib/seo";
import { MCP_TOOLS, runMcpTool } from "@/lib/mcp-tools";

/**
 * Model Context Protocol (MCP) HTTP endpoint for NutriBD.
 *
 * `GET`  → server card / tool manifest (also referenced by
 *          `/.well-known/mcp/server-card.json`).
 * `POST` → JSON-RPC 2.0 entry point supporting `initialize`, `tools/list`
 *          and `tools/call`.
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization",
};

const SERVER_INFO = {
  name: "nutribd",
  title: APP_NAME,
  version: APP_VERSION_RAW,
  description: APP_DESCRIPTION,
  protocolVersion: "2025-06-18",
  transport: "http",
  endpoint: `${SITE_URL}/api/mcp`,
  capabilities: { tools: { listChanged: false } },
  instructions:
    "NutriBD exposes free health calculators as MCP tools. Use calculate_bmi, calculate_bmr or calculate_tdee for metabolic estimates, and open_nutribd_calculator to deep-link a visitor to the matching calculator.",
  contact: { email: APP_CONTACT.email, url: `${SITE_URL}/contact` },
};

interface JsonRpcRequest {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: {
    name?: string;
    arguments?: Record<string, unknown>;
  };
}

function rpcResult(id: string | number | null, result: unknown) {
  return NextResponse.json(
    { jsonrpc: "2.0", id, result },
    { headers: CORS_HEADERS },
  );
}

function rpcError(
  id: string | number | null,
  code: number,
  message: string,
) {
  return NextResponse.json(
    { jsonrpc: "2.0", id, error: { code, message } },
    { headers: CORS_HEADERS },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET() {
  return NextResponse.json(
    { ...SERVER_INFO, tools: MCP_TOOLS },
    { headers: CORS_HEADERS },
  );
}

export async function POST(request: Request) {
  let payload: JsonRpcRequest;
  try {
    payload = (await request.json()) as JsonRpcRequest;
  } catch {
    return rpcError(null, -32700, "Parse error: request body is not valid JSON.");
  }

  const id = payload?.id ?? null;

  switch (payload?.method) {
    case "initialize":
      return rpcResult(id, SERVER_INFO);

    case "notifications/initialized":
      return new Response(null, { status: 202, headers: CORS_HEADERS });

    case "tools/list":
      return rpcResult(id, { tools: MCP_TOOLS });

    case "tools/call": {
      const name = payload.params?.name ?? "";
      try {
        const result = runMcpTool(name, payload.params?.arguments ?? {});
        return rpcResult(id, {
          content: [{ type: "text", text: JSON.stringify(result) }],
          structuredContent: result,
          isError: false,
        });
      } catch (error) {
        return rpcResult(id, {
          content: [
            {
              type: "text",
              text: error instanceof Error ? error.message : "Tool call failed.",
            },
          ],
          isError: true,
        });
      }
    }

    default:
      return rpcError(id, -32601, `Method not found: ${payload?.method ?? ""}`);
  }
}
