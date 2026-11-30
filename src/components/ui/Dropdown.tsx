"use client"

import { Pencil, Trash, Share } from "lucide-react"
import { createPortal } from "react-dom"
import "@/src/app/globals.css"

const itemClass =
    "w-full px-3 py-2 rounded-lg flex items-center gap-2 text-[11px] text-left hover:bg-zinc-700 transition-colors cursor-pointer bg-transparent border-none"

export default function Dropdown({ onClose, useRef, position }: any) {


    return createPortal(
        <div className="animate-modal flex flex-col gap-0.5 fixed bg-zinc-800 border border-zinc-700 rounded-xl shadow-[0_4px_20px_rgba(0,40,80,0.08)] w-50 z-[100] overflow-hidden p-1"
            style={{ top: position?.top, left: position?.left }}
            ref={useRef}
        >

            <button className={`${itemClass} text-zinc-300`}>
                <Pencil size={14} />
                Edit Title
            </button>

            <button className={`${itemClass} text-zinc-300`}>
                <Share size={14} />
                Share
            </button>

            <div className="h-px bg-zinc-700 my-0.5" />

            <button className={`${itemClass} text-red-500`}>
                <Trash size={14} />
                Delete
            </button>

        </div>,
        document.body
    )
}
