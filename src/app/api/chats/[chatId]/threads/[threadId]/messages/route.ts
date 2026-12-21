import { NextResponse } from "next/server";
import { getUserId } from "@/src/lib/supabase/auth";
import { supabaseAdmin } from "@/src/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ chatId: string; threadId: string }> },
) {
  try {
    const { chatId, threadId } = await params;
    const { role, content } = await req.json();
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json({ message: "Unauthorized." }, { status: 401 });
    }

    if (role !== "user" && role !== "assistant") {
      return NextResponse.json({ message: "Invalid role" }, { status: 400 });
    }

    if (typeof content !== "string" || content.trim().length === 0) {
      return NextResponse.json(
        { message: "Message content cannot be empty." },
        { status: 400 },
      );
    }

    const { data: thread, error: threadError } = await supabaseAdmin
      .from("threads")
      .select("id, chats!inner(user_id)")
      .eq("id", threadId)
      .eq("chat_id", chatId)
      .eq("chats.user_id", userId)
      .maybeSingle();

    if (threadError) {
      return NextResponse.json(
        { mesage: threadError.message },
        { status: 500 },
      );
    }

    if (!thread) {
      return NextResponse.json(
        { message: "Thread not found" },
        { status: 404 },
      );
    }

    const { data: message, error: insertError } = await supabaseAdmin
      .from("threads")
      .insert({
        thread_id: threadId,
        role,
        content: content.trim(),
      })
      .select("id, thread_id, role, content, created_at")
      .single();

    if (insertError) {
      return NextResponse.json(
        { message: insertError.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ message }, { status: 201 });
    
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
