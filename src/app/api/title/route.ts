import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
const client = new Anthropic();
import { getUserId } from "@/src/lib/supabase/auth";
import { supabaseAdmin } from "@/src/lib/db";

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
    const { message, chatId, system } = (await req.json()) as {
      message: string;
      system?: string;
      chatId: string;
    };

    const fullSystem = system ? `${TIYLE_SYSTEM}\n\n${system}` : TIYLE_SYSTEM;

    const { data: messageTitle, error } = await supabaseAdmin
      .from("chats")
      .select("id, user_id")
      .eq("id", chatId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        {
          message: error.message,
        },
        {
          status: 500,
        },
      );
    }

    if (!messageTitle) {
      return NextResponse.json(
        {
          message: "Chat could not find",
        },
        {
          status: 404,
        },
      );
    }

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

    const title = reply.trim();

    const { error: updateError } = await supabaseAdmin
      .from("chats")
      .update({ title })
      .eq("id", chatId)
      .eq("user_id", userId);

    if (updateError) {
      return NextResponse.json(
        {
          message: updateError.message,
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json({
      title,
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
