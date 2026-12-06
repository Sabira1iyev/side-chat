import { NextResponse } from "next/server";
import { createClient } from "@/src/lib/supabase/server";

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(origin);
    }
    console.error("Supabase OAuth code exchange failed:", error.message);
  }
  return NextResponse.redirect(`${origin}/?auth_error=1`);
}
