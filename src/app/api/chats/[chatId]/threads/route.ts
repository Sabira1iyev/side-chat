import { getUserId } from "@/src/lib/supabase/auth";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/src/lib/db";
import { checkChatAccess } from "@/src/lib/access";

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

    const accessError = await checkChatAccess(chatId, userId);
    if (accessError) return accessError;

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

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ chatId: string }> },
) {
  try {
    const userId = await getUserId();
    const { chatId } = await params;

    if (!userId) {
      return NextResponse.json(
        {
          message: "Unauthorized.",
        },
        {
          status: 401,
        },
      );
    }

    const accessError = await checkChatAccess(chatId, userId);
    if (accessError) return accessError;

    const { data: threads, error: threadsError } = await supabaseAdmin
      .from("threads")
      .select("id, chat_id, message_index, selected_text, created_at")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true });

    if (threadsError) {
      return NextResponse.json(
        {
          message: threadsError.message,
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
      {
        threads,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Threads could not load:", error);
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
