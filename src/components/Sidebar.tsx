"use client"

import { Chat } from "../types/type"
import { SquarePen, X, EllipsisVertical } from "lucide-react"



interface SideBarProps {
    chats: Chat[];
    activeChatId: string | null;
    onSelectChat: (id: string) => void;
    onNewChat: () => void;
    isClosing: boolean;
    onClosed: () => void;
}

export default function Sidebar({ chats, activeChatId, onSelectChat, onNewChat, isClosing, onClosed }: SideBarProps) {
    return (
        <aside
            onAnimationEnd={() => { if (isClosing) onClosed() }}
            className={`${isClosing ? "animate-sidebar-out" : "animate-sidebar"} fixed inset-y-2 left-2 z-50 flex w-[85vw] max-w-xs flex-col overflow-hidden rounded-3xl border border-orange-500/20 bg-zinc-900/90 shadow-[0_20px_60px_rgba(0,0,0,0.5)] ring-1 ring-black/20 backdrop-blur-2xl backdrop-saturate-150 md:static md:order-first md:m-2 md:w-72 md:shrink-0 md:bg-zinc-900/70 lg:w-80`}>

            <nav className="flex flex-col gap-1 flex-1 py-3">
                <button
                    className={`flex items-center justify-start gap-2 cursor-pointer rounded-lg px-3 py-2 mx-3 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors`}
                    onClick={onNewChat}

                >
                    <SquarePen size={14} />
                    New Chat
                </button>
                <div className="flex flex-col gap-0.5 px-3 py-3">
                    {chats.map((chat) => (
                        <div className={`group flex items-center justify-between gap-1 px-3 py-2 rounded-lg mb-0.5 hover:bg-zinc-800 ${chat.id === activeChatId ? "bg-zinc-800" : ""} transition-colors cursor-pointer `}
                            key={chat.id}
                        >
                            <button className="flex items-center gap-1 rounded-lg text-[15px] text-zinc-200 transition-colors cursor-pointer"
                                onClick={() => onSelectChat(chat.id)}
                            >
                                {chat.title}
                            </button>
                            <button className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer">
                                <EllipsisVertical size={20} />
                            </button>
                        </div>
                    ))}
                </div>
            </nav>

        </aside>
    )
}