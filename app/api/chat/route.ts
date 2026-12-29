
import { NextRequest, NextResponse } from "next/server";
import { AIProjectClient } from "@azure/ai-projects";
import { DefaultAzureCredential } from "@azure/identity";

export const runtime = "nodejs";
export const maxDuration = 60;

const endpoint =
  "https://mahendrathirumala-7936-resource.services.ai.azure.com/api/projects/mahendrathirumala-7936";

const agentName = "ivory-agent-4jf7tlghtw";

// Initialize Azure client
const credential = new DefaultAzureCredential();

const projectClient = new AIProjectClient(
  endpoint,
  credential
);

// Bind client to your existing Azure AI agent
const openai = projectClient.getOpenAIClient({
  azureConfig: {
    allowPreview: true,
    agentName,
  },
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const message =
      typeof body.message === "string"
        ? body.message.trim()
        : "";

    let conversationId =
      typeof body.conversationId === "string"
        ? body.conversationId
        : undefined;

    if (!message) {
      return NextResponse.json(
        { error: "Message cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > 12000) {
      return NextResponse.json(
        { error: "Message exceeds 12,000 characters." },
        { status: 400 }
      );
    }

    // Create conversation for the first message
    if (!conversationId) {
      const conversation = await openai.conversations.create({
        items: [
          {
            type: "message",
            role: "user",
            content: message,
          },
        ],
      });

      conversationId = conversation.id;

      // Generate agent response
      const response = await openai.responses.create({
        conversation: conversationId,
      });

      return NextResponse.json({
        success: true,
        conversationId,
        reply: response.output_text || "",
      });
    }

    // Continue existing conversation
    const response = await openai.responses.create({
      conversation: conversationId,
      input: message,
    });

    return NextResponse.json({
      success: true,
      conversationId,
      reply: response.output_text || "",
    });

  } catch (error) {
    console.error("Azure AI Agent Error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to communicate with Azure AI Agent.",
        detail:
          error instanceof Error
            ? error.message
            : "Unknown server error",
      },
      { status: 500 }
    );
  }
}
