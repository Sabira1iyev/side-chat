"use client"

import { Chat } from "../types/type"
import { SquarePen, X } from "lucide-react"



interface SideBarProps {
    chats: Chat[];
    activeChatId: string | null;
    onSelectChat: (id: string) => void;
    onNewChat: () => void;

}

export default function Sidebar({ chats, activeChatId, onSelectChat, onNewChat }: SideBarProps) {
    return (
        <aside className="animate-sidebar fixed inset-y-2 left-2 z-50 flex w-[85vw] max-w-xs flex-col overflow-hidden rounded-3xl border border-orange-500/20 bg-zinc-900/90 shadow-[0_20px_60px_rgba(0,0,0,0.5)] ring-1 ring-black/20 backdrop-blur-2xl backdrop-saturate-150 md:static md:order-first md:m-2 md:w-72 md:shrink-0 md:bg-zinc-900/70 lg:w-80">
            
            
            <button
                className="flex items-center justify-center gap-2 cursor-pointer"
                onClick={onNewChat}
            > 
                <SquarePen size={14} />
                New Chat
            </button>
        </aside>
    )
}