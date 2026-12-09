import { getUserId } from "@/src/lib/supabase/auth";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ chatId: string }> },
) {
  try {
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

    const { chatId } = await params;
    const { messageIndex, selected_text } = await req.json();

    if (!Number.isInteger(messageIndex) || messageIndex < 0) {
      return NextResponse.json(
        {
          message: "Invalid message index.",
        },
        {
          status: 400,
        },
      );
    }

    if (typeof selected_text !== "string" || !selected_text.trim()) {
      return NextResponse.json(
        { message: "Selected text cannot be empty." },
        { status: 400 },
      );
    }

    const { data: chat, error: chatError } = await supabaseAdmin
      .from("chats")
      .select("id")
      .eq("id", chatId)
      .eq("user_id", userId)
      .maybeSingle();

    if (chatError) {
      NextResponse.json({ message: chatError.message }, { status: 500 });
      return;
    }

    if (!chat) {
      return NextResponse.json(
        {
          message: "Chat not found.",
        },
        {
          status: 404,
        },
      );
    }

    const { data: thread, error: insertError } = await supabaseAdmin
      .from("threads")
      .insert({
        chat_id: chatId,
        selected_text: selected_text.trim(),
        message_index: messageIndex,
      })
      .select("id, chat_id, selected_text, message_index, created_at")
      .single();

    if (insertError) {
      return NextResponse.json(
        {
          message: insertError.message,
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json({ thread }, { status: 201 });
  } catch (error) {
    console.error("Could not create thread: ", error);
    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}

