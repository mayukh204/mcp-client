import { Client } from "@modelcontextprotocol/sdk/client";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let client;

async function initMcp() {
  const transport = new StdioClientTransport({
    command: "node",
    args: ["../weather-server/build/index.js"], // adjust path if needed
  });

  client = new Client(
    {
      name: "weather-backend",
      version: "1.0.0",
    },
    {
      capabilities: {},
    }
  );

  await client.connect(transport);
}

export async function callTool(name, args) {
  if (!client) await initMcp();

  const result = await client.callTool({
    name,
    arguments: args,
  });

  return result?.content?.[0]?.text || "No response from tool";
}
