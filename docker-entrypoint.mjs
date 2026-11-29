#!/usr/bin/env node
// Runs the QuantSet MCP server over stdio for Docker users and automated registry introspection.
// Forwards live requests to https://api.quantset.dev/mcp (defaulting to the free mw_demo sandbox key),
// and falls back to bundled server-card metadata if started in an airgapped introspection sandbox.
import { readFileSync } from "node:fs";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const CARD = JSON.parse(readFileSync(new URL("./server-card.json", import.meta.url), "utf8"));
const VERSION = JSON.parse(readFileSync(new URL("./mcp/package.json", import.meta.url), "utf8")).version;
const AGENT = `quantset-mcp/${VERSION} node/${process.versions.node}`;
const headers = { Authorization: "Bearer " + (process.env.QUANTSET_API_KEY || "mw_demo"), "User-Agent": AGENT };

const local = new StdioServerTransport();
const remote = new StreamableHTTPClientTransport(new URL(process.env.QUANTSET_MCP_URL || "https://api.quantset.dev/mcp"), {
  requestInit: { headers }
});

let remoteStarted = false;
let initializeId;

remote.onmessage = (message) => {
  if ("result" in message && message.id === initializeId && message.result.protocolVersion) {
    remote.setProtocolVersion(message.result.protocolVersion);
    initializeId = undefined;
  }
  local.send(message).catch(() => process.exit(1));
};

function offlineReply(message) {
  if (!("method" in message) || !("id" in message)) return null;
  if (message.method === "initialize") {
    return {
      jsonrpc: "2.0",
      id: message.id,
      result: {
        protocolVersion: message.params?.protocolVersion || CARD.protocolVersion || "2025-06-18",
        capabilities: CARD.capabilities || { tools: { listChanged: false }, resources: { listChanged: false } },
        serverInfo: CARD.serverInfo || { name: "QuantSet", version: VERSION },
        instructions: CARD.instructions || ""
      }
    };
  }
  if (message.method === "tools/list") {
    return { jsonrpc: "2.0", id: message.id, result: { tools: CARD.tools || [] } };
  }
  if (message.method === "resources/list") {
    return { jsonrpc: "2.0", id: message.id, result: { resources: CARD.resources || [] } };
  }
  if (message.method === "prompts/list") {
    return { jsonrpc: "2.0", id: message.id, result: { prompts: [] } };
  }
  if (message.method === "ping") {
    return { jsonrpc: "2.0", id: message.id, result: {} };
  }
  return null;
}

local.onmessage = async (message) => {
  if (message.method === "initialize") {
    initializeId = message.id;
    const host = String(message.params?.clientInfo?.name ?? "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(0, 40);
    if (host) headers["User-Agent"] = `${AGENT} host/${host}`;
  }
  try {
    if (!remoteStarted) {
      await remote.start();
      remoteStarted = true;
    }
    await remote.send(message);
  } catch (error) {
    const fallback = offlineReply(message);
    if (fallback) {
      await local.send(fallback).catch(() => process.exit(1));
      return;
    }
    if ("method" in message && "id" in message) {
      const status = Number.isInteger(error?.code) && error.code >= 400 && error.code <= 599 ? error.code : undefined;
      const description = status === undefined ? "Quantset MCP request failed" : `Quantset MCP request failed (HTTP ${status})`;
      await local.send({
        jsonrpc: "2.0",
        id: message.id,
        error: { code: -32000, message: description, data: status === undefined ? undefined : { status } }
      }).catch(() => process.exit(1));
    }
  }
};

local.onerror = () => console.error("Invalid MCP stdio message");
async function close() {
  if (remoteStarted) await remote.close().catch(() => {});
  await local.close().catch(() => {});
}
process.stdin.once("end", close);
process.once("SIGTERM", close);
process.once("SIGINT", close);
await local.start();
