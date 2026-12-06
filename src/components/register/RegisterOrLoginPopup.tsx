"use client"

import { createPortal } from "react-dom";
import { FcGoogle } from "react-icons/fc";
import { FaPhone, FaApple } from "react-icons/fa";
import { X } from "lucide-react";
import { useState } from "react";
import { createClient } from "@/src/lib/supabase/client";


export default function RegisterOrLogin({ onClose }: { onClose?: () => void }) {


    const [email, setEmail] = useState("");

    const handleLoginGoogle = async () => {
        const supabase = createClient();
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/api/auth/callback`,
            }
        });
        if (error) {
            console.log("Error logging in with Google:", error.message);
        }

    }

    return createPortal(
        <div className="animate-backdrop fixed inset-0 z-100 flex items-center justify-center bg-black/50">
            <div className="animate-modal bg-zinc-700 border border-zinc-700/50 w-[90%] max-w-md p-6 rounded-3xl shadow-2xl relative flex flex-col justify-center items-center gap-5">
                <div className="flex flex-col items-center justify-between gap-2">

                    <h1 className="text-center text-3xl">Register or Login</h1>
                    <p className="text-center text-zinc-400">You’ll get smarter responses and can upload files, images, and more.</p>
                </div>
                <button className="flex items-center w-full justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer"
                    onClick={handleLoginGoogle}>
                    <FcGoogle size={24} />
                    <span>Continue with Google</span>
                </button>
                <button className="flex items-center w-full justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer">
                    <FaPhone size={20} />
                    <span>Continue with Phone</span>
                </button>
                <button className="flex items-center w-full justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer">
                    <FaApple size={24} />
                    <span>Continue with Apple</span>
                </button>
                <h3 className="flex text-center">- OR -</h3>

                <input type="email"
                    onChange={(e) => setEmail(e.target.value)}
                    value={email}
                    className="flex items-center text-center w-full justify-center gap-2 border border-zinc-500/50 bg-zinc-600 outline-none text-zinc-300 py-2 px-4 rounded-full transition-colors cursor-pointer"
                    placeholder="Type your Email" />


                <button className="absolute top-3 right-3 z-50 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/10 text-zinc-300 backdrop-blur transition hover:bg-white/20 hover:text-white" onClick={onClose}>
                    <X size={16} />
                </button>
            </div>

        </div>,
        document.body
    )
}
