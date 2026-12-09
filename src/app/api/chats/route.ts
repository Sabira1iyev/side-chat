import { NextResponse } from "next/server";
import { getUserId } from "@/src/lib/supabase/auth";
import { supabaseAdmin } from "@/src/lib/db";

export async function POST(req: Request) {
  try {
    const userId = await getUserId();

    if (!userId) {
      return NextResponse.json(
        {
          message: "Unauthorized!",
        },
        {
          status: 401,
        },
      );
    }

    const { title } = await req.json();

    const { data: chat, error } = await supabaseAdmin
      .from("chats")
      .insert({
        user_id: userId,
        title: title || "New chat",
      })
      .select("id, title, created_at")
      .single();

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

    return NextResponse.json(
      {
        chat,
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.log("Error network problem: ", error);
    return NextResponse.json(
      {
        message: "Network error.",
      },
      {
        status: 500,
      },
    );
  }
}
