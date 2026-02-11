import { Server } from "@modelcontextprotocol/sdk/server";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "weather-server",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

// ---- LIST TOOLS ----
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_alerts",
        description: "Get weather alerts for a US state",
        inputSchema: {
          type: "object",
          properties: {
            state: { type: "string" }
          },
          required: ["state"]
        }
      },
      {
        name: "get_forecast",
        description: "Get weather forecast by coordinates",
        inputSchema: {
          type: "object",
          properties: {
            latitude: { type: "number" },
            longitude: { type: "number" }
          },
          required: ["latitude", "longitude"]
        }
      }
    ]
  };
});

// ---- CALL TOOL ----
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "get_alerts") {
    return {
      content: [
        {
          type: "text",
          text: `⚠️ Weather alerts for ${args.state}: No severe alerts currently.`
        }
      ]
    };
  }

  if (name === "get_forecast") {
    return {
      content: [
        {
          type: "text",
          text: `🌤 Forecast for (${args.latitude}, ${args.longitude}): Sunny, 25°C`
        }
      ]
    };
  }

  throw new Error("Unknown tool");
});

const transport = new StdioServerTransport();
await server.connect(transport);

console.log("MCP Weather Server running...");
