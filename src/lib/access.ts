import "server-only";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "./db";

export async function checkThreadAccess(
  chatId: string,
  threadId: string,
  userId: string,
) {
  const { data: thread, error } = await supabaseAdmin
    .from("threads")
    .select("id, chats!inner(user_id)")
    .eq("id", threadId)
    .eq("chat_id", chatId)
    .eq("chats.user_id", userId)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ message: error.message });
  }
  if (!thread) {
    NextResponse.json({ message: "Thread not found." }, { status: 404 });
  }
  return null;
}
