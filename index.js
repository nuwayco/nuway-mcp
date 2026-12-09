#!/usr/bin/env node
// NUWAY MCP for clients that only start local (stdio) servers, such as Claude Desktop.
// Every tool lives on the hosted server (https://ai.nuway.co/mcp); this relays
// tools/list and tools/call to it with the company API key, so tools added there
// show up here without a new release.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const VERSION = "1.0.0";
// A chat turn can run past the SDK's 60 s default.
const CALL_TIMEOUT_MS = 300_000;

const key = (process.env.NUWAY_API_KEY || "").trim();
if (!key) {
  console.error("NUWAY_API_KEY is not set. Copy your company API key from the API page of the NUWAY dashboard.");
  process.exit(1);
}
const url = new URL(process.env.NUWAY_MCP_URL || "https://ai.nuway.co/mcp");

const remote = new Client({ name: "nuway-mcp", version: VERSION });
try {
  await remote.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { "X-API-KEY": key } } }));
} catch (err) {
  console.error(`Could not connect to ${url}: ${err.message}`);
  process.exit(1);
}

const server = new Server(
  { name: "NUWAY", version: VERSION },
  { capabilities: { tools: {} }, instructions: remote.getInstructions() },
);
server.setRequestHandler(ListToolsRequestSchema, (request) => remote.listTools(request.params));
server.setRequestHandler(CallToolRequestSchema, (request) =>
  remote.callTool(request.params, undefined, { timeout: CALL_TIMEOUT_MS }));
await server.connect(new StdioServerTransport());
