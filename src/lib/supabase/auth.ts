import { createClient } from "@/src/lib/supabase/server";

export async function getUserId(){
    const supabase = await createClient();
    const {data} = await supabase.auth.getClaims();
    return data?.claims?.sub ?? null;
}