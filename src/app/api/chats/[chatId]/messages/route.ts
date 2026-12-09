import { NextResponse } from "next/server";
import { getUserId } from "@/src/lib/supabase/auth";
import { supabaseAdmin } from "@/src/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ chatId: string }> },
) {
  try {
    const userId = await getUserId();
    const { chatId } = await params;
    const { role, content } = await req.json();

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

    if (role !== "user" && role !== "assistant") {
      return NextResponse.json(
        { message: "Invalid role." },
        {
          status: 400,
        },
      );
    }

    if (typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        {
          message: "Message content cannot be empty.",
        },
        {
          status: 400,
        },
      );
    }

    const { data: chat, error } = await supabaseAdmin
      .from("chats")
      .select("id")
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

    if (!chat) {
      return NextResponse.json(
        {
          message: "No chat found.",
        },
        {
          status: 404,
        },
      );
    }

    const { data: message, error: insertError } = await supabaseAdmin
      .from("messages")
      .insert({
        chat_id: chatId,
        role,
        content: content.trim(),
      })
      .select("id, chat_id, role, content, created_at")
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

    return NextResponse.json(
      { message },
      {
        status: 201,
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ chatId: string }> },
) {
  try {
    const userId = await getUserId();
    const { chatId } = await params;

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

    const { data: chat, error: chatError } = await supabaseAdmin
      .from("chats")
      .select("id")
      .eq("id", chatId)
      .eq("user_id", userId)
      .maybeSingle();

    if (chatError) {
      return NextResponse.json(
        {
          message: chatError.message,
        },
        {
          status: 500,
        },
      );
    }

    if (!chat) {
      return NextResponse.json(
        {
          message: "Chat is not found.",
        },
        {
          status: 404,
        },
      );
    }

    const { data: messages, error: messageError } = await supabaseAdmin
      .from("messages")
      .select("role, content, created_at")
      .eq("chat_id", chatId)
      .order("created_at", { ascending: true })

    if (messageError) {
      return NextResponse.json(
        {
          message: messageError.message,
        },
        {
          status: 500,
        },
      );
    }

    return NextResponse.json(
      {
        messages,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}
