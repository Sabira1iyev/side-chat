import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
const client = new Anthropic();
import { getUserId } from "@/src/lib/supabase/auth";

const TIYLE_SYSTEM = `Write a very short title (2-4 words) for chat that starts with the user's message. Use the same language as the message. Reply with the title only: no quotes, no punctuation at the end.`;

export async function POST(req: Request) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json(
      {
        message: "Unauthorized",
      },
      {
        status: 401,
      },
    );
  }
  try {
    const { message, system } = (await req.json()) as {
      message: string;
      system?: string;
    };

    const fullSystem = system ? `${TIYLE_SYSTEM}\n\n${system}` : TIYLE_SYSTEM;

    const response = await client.messages.create({
      model: "claude-haiku-5-5",
      max_tokens: 256,
      system: fullSystem,
      messages: [{ role: "user", content: message }],
    });

    const reply = response.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    return NextResponse.json({
      title: reply.trim(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: "Assistant server error!",
      },
      {
        status: 500,
      },
    );
  }
}
