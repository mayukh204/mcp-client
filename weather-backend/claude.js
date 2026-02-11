import axios from "axios";
import { callTool } from "./mcpClient.js";


if (!CLAUDE_API_KEY) {
  throw new Error("ANTHROPIC_API_KEY not set in environment");
}

/* -------------------------------------------------- */
/*  LOW LEVEL CLAUDE CALL                             */
/* -------------------------------------------------- */

async function callClaude(messages, tools = []) {
  try {
    const response = await axios.post(
      "https://api.anthropic.com/v1/messages",
      {
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1000,
        messages,
        tools,
        tool_choice: { type: "auto" } // REQUIRED when using tools
      },
      {
        headers: {
          "x-api-key": CLAUDE_API_KEY,
          "anthropic-version": "2023-06-01",
          "Content-Type": "application/json"
        }
      }
    );

    return response.data;
  } catch (error) {
    console.log("🔥 FULL CLAUDE ERROR:");
    console.log(error.response?.data);
    throw error;
  }
}

/* -------------------------------------------------- */
/*  MAIN PROCESS FUNCTION                             */
/* -------------------------------------------------- */

export async function processMessage(userMessage) {
  console.log("Incoming message:", userMessage);

  const tools = [
    {
      name: "get_alerts",
      description: "Get weather alerts for US state",
      input_schema: {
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
      input_schema: {
        type: "object",
        properties: {
          latitude: { type: "number" },
          longitude: { type: "number" }
        },
        required: ["latitude", "longitude"]
      }
    }
  ];

  /* ---------- FIRST CALL TO CLAUDE ---------- */

  const initialResponse = await callClaude(
    [
      {
        role: "user",
        content: [
          { type: "text", text: userMessage }
        ]
      }
    ],
    tools
  );

  const firstMessage = initialResponse.content[0];

  /* ---------- IF CLAUDE WANTS TOOL ---------- */

  if (firstMessage.type === "tool_use") {
    console.log("Claude wants tool:", firstMessage.name);
    console.log("Tool input:", firstMessage.input);

    const toolResult = await callTool(
      firstMessage.name,
      firstMessage.input
    );

    /* ---------- SEND TOOL RESULT BACK ---------- */

    const finalResponse = await callClaude(
      [
        {
          role: "user",
          content: [
            { type: "text", text: userMessage }
          ]
        },
        firstMessage,
        {
          role: "tool",
          tool_use_id: firstMessage.id,
          content: [
            { type: "text", text: toolResult }
          ]
        }
      ],
      tools
    );

    return finalResponse.content[0].text;
  }

  /* ---------- NORMAL TEXT RESPONSE ---------- */

  return firstMessage.text;
}
