"use client"

import { createPortal } from "react-dom";
import { FcGoogle } from "react-icons/fc";
import { FaPhone, FaApple } from "react-icons/fa";


export default function RegisterOrLogin() {

    return createPortal(
        <div className="animate-backdrop fixed inset-0 z-100 flex items-center justify-center bg-black/50">
            <div className="animate-modal bg-zinc-700 border border-zinc-700/50 w-[90%] max-w-md p-6 rounded-3xl shadow-2xl relative flex flex-col gap-5">
                <div className="flex flex-col items-center justify-between gap-2">

                    <h1 className="text-center text-3xl">Register or Login</h1>
                    <p className="text-center text-zinc-400">You’ll get smarter responses and can upload files, images, and more.</p>
                </div>
                <button className="flex items-center justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer">
                    <FcGoogle size={24} />
                    <span>Continue with Google</span>
                </button>
                <button className="flex items-center justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer">
                    <FaPhone size={20} />
                    <span>Continue with Phone</span>
                </button>
                <button className="flex items-center justify-center gap-2 border border-zinc-500/50 bg-zinc-600 hover:bg-zinc-500 text-zinc-300 hover:text-white py-2 px-4 rounded-full transition-colors cursor-pointer">
                    <FaApple size={24} />
                    <span>Continue with Apple</span>
                </button>
            </div>
        </div>,
        document.body
    )
}
