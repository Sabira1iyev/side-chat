"use client"

import { useRef, useState, useEffect } from "react";
import { Chat, Thread } from "../types/type"
import { SquarePen, EllipsisVertical, GitBranch, LogOut } from "lucide-react"
import Dropdown from "./ui/Dropdown";
import RegisterOrLogin from "./register/RegisterOrLoginPopup";
import { User } from "@supabase/supabase-js";
import Avatar from "./ui/Avatar";


interface SideBarProps {
    chats: Chat[];
    activeChatId: string | null;
    onSelectChat: (id: string) => void;
    onNewChat: () => void;
    isClosing: boolean;
    onClosed: () => void;
    onSelectThread: (chatId: string, thread: Thread) => void;
    user: User | null;
    onLoginClick: () => void;
    authLoading: boolean;
    onSignOut: () => void;
}

export default function Sidebar({ chats, activeChatId, onSelectChat, onNewChat, isClosing, onClosed, onSelectThread, user, onLoginClick, authLoading, onSignOut }: SideBarProps) {

    const [openThreadId, setOpenThreadId] = useState<string | null>(null);
    const [isTitleMenuOpen, setIsTitleMenuOpen] = useState(false);
    const titleMenuRef = useRef<HTMLDivElement>(null);
    const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
    const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);




    useEffect(() => {
        const titleMenuOutsideClick = (event: MouseEvent) => {
            if (
                titleMenuRef.current &&
                !titleMenuRef.current.contains(event.target as Node)
            ) {
                setIsTitleMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", titleMenuOutsideClick);
        return () => {
            document.removeEventListener("mousedown", titleMenuOutsideClick)
        }

    }, [isTitleMenuOpen])

    const name = user?.user_metadata?.full_name ?? user?.email ?? "User";
    const avatarUrl = user?.user_metadata?.avatar_url ?? user?.user_metadata?.picture;
    return (
        <aside
            onAnimationEnd={() => { if (isClosing) onClosed() }}
            className={`${isClosing ? "animate-sidebar-out" : "animate-sidebar"} fixed inset-y-2 left-2 z-50 flex w-[85vw] max-w-xs flex-col justify-between overflow-hidden rounded-3xl border border-orange-500/20 bg-zinc-900/90 shadow-[0_20px_60px_rgba(0,0,0,0.5)] ring-1 ring-black/20 backdrop-blur-2xl backdrop-saturate-150 md:static md:order-first md:m-2 md:w-72 md:shrink-0 md:bg-zinc-900/70 lg:w-80`}>
            <div className="flex flex-col gap-1 flex-1 py-3">

                <nav>
                    <button
                        className={`flex items-center justify-start gap-2 cursor-pointer rounded-lg px-3 py-2 mx-3 text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 transition-colors`}
                        onClick={onNewChat}

                    >
                        <SquarePen size={14} />
                        New Chat
                    </button>
                    <div className="flex flex-col gap-0.5 px-3 py-3">
                        {chats.map((chat) => {
                            const isThreadOpen = openThreadId === chat.id;
                            return (
                                <div key={chat.id}>
                                    <div className={`group flex items-center gap-2 px-3 py-2 rounded-lg mb-0.5 hover:bg-zinc-800 ${chat.id === activeChatId ? "bg-zinc-800" : ""} transition-colors cursor-pointer`}>
                                        <button className="shrink-0 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"

                                            onClick={() => setOpenThreadId(isThreadOpen ? null : chat.id)}                                    >
                                            <GitBranch size={15} />
                                        </button>
                                        <button
                                            className="min-w-0 flex-1 truncate text-left text-[15px] text-zinc-200 transition-colors cursor-pointer"
                                            onClick={() => onSelectChat(chat.id)}
                                        >
                                            {chat.title}
                                        </button>
                                        <button className="shrink-0 text-zinc-400 hover:text-zinc-100 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
                                            onClick={(e) => {
                                                const rect = e.currentTarget.getBoundingClientRect();
                                                setMenuPos({ top: rect.bottom + 4, left: rect.left });
                                                setIsTitleMenuOpen(!isTitleMenuOpen);
                                            }}
                                        >
                                            <EllipsisVertical size={18} />
                                        </button>
                                    </div>
                                    {isThreadOpen && (
                                        <>
                                            {chat.threads.length > 0 && (
                                                <div className="ml-5 mb-1 flex flex-col border-l border-zinc-700 pl-2">
                                                    {chat.threads.map((thread) => (
                                                        <button
                                                            key={thread.id}
                                                            title={thread.branch?.selectedText}
                                                            onClick={() => onSelectThread(chat.id, thread)}
                                                            className="truncate rounded-lg px-2 py-1 text-left text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 cursor-pointer"
                                                        >
                                                            ↳ {thread.branch?.selectedText}

                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </nav>
            </div>
            {authLoading ? null : user ? (

                <div className="flex gap-2 py-3 justify-center items-center mx-2">
                    <button className="flex w-full py-3 gap-2 justify-center items-center border rounded-full border-zinc-700/50 cursor-pointer hover:bg-zinc-500">
                        <Avatar src={avatarUrl} name={name} />
                        <h3 className="text-zinc-300 text-sm">{name}</h3>
                    </button>
                    <button
                      onClick={onSignOut}
                        title="Logout"
                        className="p-3 border rounded-full outline-none border-zinc-700/50 text-zinc-400 cursor-pointer transition-colors hover:bg-zinc-500 hover:text-zinc-100"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            )
                :
                (
                    <div className="flex flex-col gap-2 py-3 justify-center items-center border border-t border-zinc-700/50">
                        <p>Login to access your chats.</p>
                        <button
                            className="flex flex-1 py-2 px-8 justify-center items-center border rounded-3xl border-zinc-700 hover:bg-zinc-700/15 cursor-pointer"
                            onClick={() => setIsRegisterModalOpen(true)}
                        >Login</button>
                    </div>
                )
            }
            {isTitleMenuOpen && (
                <Dropdown
                    onClose={() => setIsTitleMenuOpen(false)}
                    useRef={titleMenuRef}
                    position={menuPos}
                />
            )}
            {
                isRegisterModalOpen && (
                    <RegisterOrLogin onClose={() => setIsRegisterModalOpen(false)} />
                )
            }
        </aside>
    )
}