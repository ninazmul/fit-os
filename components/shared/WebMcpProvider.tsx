"use client";

import { useEffect } from "react";
import { MCP_TOOLS, runMcpTool } from "@/lib/mcp-tools";

/**
 * Minimal shape of the WebMCP `navigator.modelContext` API. The interface is
 * still shipping in chromium-based browsers, so we feature-detect before use.
 */
interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: unknown;
  execute: (args: Record<string, unknown>) => unknown;
}

interface WebMcpModelContext {
  registerTool?: (tool: WebMcpTool) => void;
}

/**
 * Registers NutriBD's calculators as in-browser WebMCP tools so that
 * agent-enabled browsers (ChatGPT, Claude, etc.) can call them directly.
 * Renders nothing.
 */
export default function WebMcpProvider() {
  useEffect(() => {
    const modelContext = (
      navigator as Navigator & { modelContext?: WebMcpModelContext }
    ).modelContext;

    if (!modelContext?.registerTool) return;

    for (const tool of MCP_TOOLS) {
      try {
        modelContext.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          execute: (args) => runMcpTool(tool.name, args ?? {}),
        });
      } catch {
        /* A browser may reject duplicate/unsupported tools — never block the page. */
      }
    }
  }, []);

  return null;
}
