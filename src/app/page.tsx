"use client"

import { Message, Thread, Chat } from "../types/type";
import { act, useEffect, useRef, useState } from "react";
import { Flame, Send, Square, PanelLeft } from "lucide-react";
import "./globals.css";
import SideChatWindow from "../components/SideChatWindow";
import Markdown from "../components/ReactMarkdown";
import Sidebar from "../components/Sidebar";
import { createClient } from "../lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import RegisterOrLogin from "../components/register/RegisterOrLoginPopup";



export default function Home() {

  const [userInput, setUserInput] = useState("");
  const [menu, setMenu] = useState<{
    x: number,
    y: number;
    text: string;
    messageIndex: number;
  } | null>(null);
  const [sideChatOpen, setSideChatOpen] = useState(false);
  const sideButtonRef = useRef<HTMLDivElement>(null);
  const [sideSelectedText, SideSetSelectedText] = useState("");
  const [mainMessageIndex, setMainMessageIndex] = useState(0);
  const [isThinking, setIsThinking] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarClosing, setIsSidebarClosing] = useState(false);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [showLogin, setShowLogin] = useState(false);

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  const messages = activeChat?.messages ?? [];
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);


  useEffect(() => {
    messageRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const textarea = e.currentTarget;
    setUserInput(textarea.value);
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  }

  useEffect(() => {
    const titleMenuMobileOutsideClick = (event: MouseEvent) => {
      if (window.innerWidth >= 768) return;

      if (
        mobileRef.current && !mobileRef.current.contains(event.target as Node)
      ) {
        setIsSidebarOpen(false);
      }
    }
    document.addEventListener("mousedown", titleMenuMobileOutsideClick);
    return () => {
      document.removeEventListener("mousedown", titleMenuMobileOutsideClick)
    }
  }, [isSidebarOpen])


  const handleSendMessage = async () => {
    if (!userInput || isThinking) return;

    const generateTitle = async (chatId: string | null, firstMessage: string) => {
      try {
        const res = await fetch("api/title", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: firstMessage,
            chatId
          }
          )
        })
        if (res.status === 401) {
          setShowLogin(true);
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.title) {
          return;
        }
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === chatId ? { ...chat, title: data.title } : chat
          )
        )
      }
      catch (error) {
        console.log("Title error: ", error);
      }
    }

    let chatId = activeChatId;

    if (!chatId) {
      try {
        const createChatRes = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json", },
          body: JSON.stringify(
            {
              title: userInput.slice(0, 20),
            }),
        });

        const createChatData = await createChatRes.json();

        if (!createChatRes.ok) {
          if (createChatRes.status === 401) {
            setShowLogin(true);
          }
          console.error("Chat creation failed:", createChatData.message);
          return;
        }

        const createChatId = createChatData.chat?.id;

        if (typeof createChatId !== "string") {
          console.error("Chat response did not include valid ID");
          return;
        }

        chatId = createChatId;

        const newChat: Chat = {
          id: chatId,
          title: createChatData.chat.title,
          createdAt: Date.now(),
          messages: [],
          threads: [],
        }


        setChats((prev) => [newChat, ...prev]);
        setActiveChatId(chatId);
        generateTitle(chatId, userInput)

      } catch (error) {
        console.log("Chat creation failed: ", error);
        return;
      }
    }

    if (!chatId) return;

    const updateMessages = (chatId: string, newMessages: Message[]) => {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId ? { ...chat, messages: newMessages } : chat
        )
      )
    }

    const userMessage: Message = { role: "user", content: userInput }
    const newMessages = [...messages, userMessage];


    try {
      const saveUserRes = await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userMessage)
      })

      const saveUserData = await saveUserRes.json();

      if (!saveUserRes.ok) {
        if (saveUserRes.status === 401) setShowLogin(true);
        console.error("User message save failed:", saveUserData.message);
        return;
      }
    }
    catch (error) {
      console.error("User message save failed:", error);
      return;
    }




    updateMessages(chatId, newMessages);
    setUserInput("");
    const textarea = document.querySelector<HTMLTextAreaElement>("#message-input");
    setIsThinking(true);



    if (textarea) textarea.style.height = "auto";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: newMessages
        })
      })
      const data = await res.json();
      if (!res.ok) {
        console.log("Error: ", data.message)
        const reply = data.reply || data.message || "Soryy, I couldn't get a response.";
        updateMessages(chatId, [...newMessages, { role: "assistant", content: reply }]);
        return
      }

      const assistantMessage: Message = { role: "assistant", content: data.reply || "Sorry, I couldnt get a response." }

      try {
        const saveAssistantMessage = await fetch(`/api/chats/${chatId}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(assistantMessage),
        })

        const saveAssistantMessageData = await saveAssistantMessage.json();

        if (!saveAssistantMessage.ok) {
          if (saveAssistantMessage.status === 401) setShowLogin(true);
          console.error("Assistant message save failed:", saveAssistantMessageData.message);
        }
      }
      catch (error) {
        console.error("Assistant message save failed:", error);
      }

      updateMessages(chatId, [...newMessages, assistantMessage]);
    }
    catch (error) {
      console.log("Assistant Error", error);
      updateMessages(chatId, [...newMessages, {
        role: "assistant", content: "Connection error, please try again later."
      }])
    }
    finally {
      setIsThinking(false);
    }
  }

  useEffect(() => {
    const loadChats = async () => {
      try {
        const res = await fetch("/api/chats");
        const data = await res.json();

        if (!res.ok) {
          console.error("Could not load chats:", data.message);
          return;
        }

        const loadedChats: Chat[] = data.chats.map(
          (chat: { id: string; title: string; created_at: string }) => ({
            id: chat.id,
            title: chat.title,
            createdAt: new Date(chat.created_at).getTime(),
            messages: [],
            threads: [],
          })
        )
        setChats(loadedChats);
        setActiveChatId(loadedChats[0]?.id ?? null);
      }
      catch (error) {
        console.error("Could not load chats:", error)
      }
      finally {
        setIsLoaded(true);
      }
    }
    loadChats();
  }, []);

  const handleContextMenu = (e: React.MouseEvent, index: number) => {
    const text = window.getSelection()?.toString().trim();
    if (!text) return;
    e.preventDefault();
    setMenu({
      x: e.clientX,
      y: e.clientY,
      text,
      messageIndex: index,
    });
  }

  useEffect(() => {
    const clickOutside = (event: MouseEvent) => {
      const click = sideButtonRef.current?.contains(event.target as Node);
      if (!click) {
        setMenu(null);
      }
    };
    document.addEventListener("mousedown", clickOutside);
    return () => {
      document.removeEventListener("mousedown", clickOutside)
    }
  }, [menu]);

  const updateThreadMessages =
    (chatId: string,
      threadId: string,
      newMessages: Message[]) => {
      setChats((prev) =>
        prev.map((chat) => {
          if (chat.id !== chatId) return chat;
          const exists = chat.threads.some((t) => t.id === threadId);
          const threads = exists
            ? chat.threads.map((t) => (t.id === threadId ? { ...t, messages: newMessages } : t)) :
            [...chat.threads, {
              id: threadId,
              messages: newMessages,
              branch: { parentThreadId: chatId, messageIndex: mainMessageIndex, selectedText: sideSelectedText }
            }];
          return { ...chat, threads };
        })
      );
    };

  const loadThreadMessages = async (chatId: string, threadId: string) => {
    try {
      const res = await fetch(`/api/chats/${chatId}/threads/${threadId}/messages`);
      const data = await res.json();

      if (!res.ok) {
        console.error("Could not load thread messages:", data.messages);
        return;
      }
      const loadedMessages: Message[] = data.messages.map(
        (message: Message) => ({
          role: message.role,
          content: message.content,
        })
      );
      updateThreadMessages(chatId, threadId, loadedMessages);
    }
    catch (error) {
      console.error("Could not load thread messages:", error);
    }
  }




  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => {
      subscription.unsubscribe();
    }
  }, []);

  const handleSignOut = async () => {
    await createClient().auth.signOut();
    setUser(null);
  }


  useEffect(() => {
    if (!activeChatId) return;

    let cancelled = false;

    const loadedMessage = async () => {
      try {
        const res = await fetch(`/api/chats/${activeChatId}/messages`);
        const data = await res.json();

        if (!res.ok) {
          if (res.status === 401) setShowLogin(true);
          console.error("Could not load messages:", data.message);
          return;
        }

        if (cancelled) return;

        const loadedMessages: Message[] = data.messages.map(
          (message: Message) => ({
            role: message.role,
            content: message.content,
          }),
        );
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChatId && chat.messages.length === 0 ?
              { ...chat, messages: loadedMessages } : chat,));
      }
      catch (error) {
        console.error("Could not load messages: ", error);
      }
    };
    loadedMessage();

    return () => {
      cancelled = true;
    };
  }, [activeChatId])

  useEffect(() => {

    if (!activeChatId) return;

    let cancelled = false;

    const loadThreads = async () => {
      try {
        const res = await fetch(`/api/chats/${activeChatId}/threads`);
        const data = await res.json();

        if (!res.ok) {
          console.error("Could not load threads:", data.message);
          return;
        }
        if (cancelled) return;

        const loadedThreads: Thread[] = data.threads.map(
          (thread: { id: string; message_index: number; selected_text: string }) => ({
            id: thread.id,
            messages: [],
            branch: {
              parentThreadId: activeChatId,
              messageIndex: thread.message_index,
              selectedText: thread.selected_text,
            }
          })
        );
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeChatId && chat.threads.length === 0
              ? { ...chat, threads: loadedThreads }
              : chat))

      }
      catch (error) {
        console.error("Could not load threads:", error)
      }
    }
    loadThreads();

    return () => {
      cancelled = true;
    }
  }, [activeChatId])

  return (

    <div className="flex h-dvh flex-col bg-zinc-900 text-zinc-100">
      <header className="flex items-center gap-2 border-b border-orange-500/30 px-4 py-3 sm:px-6 sm:py-4 shadow-[0_1px_20px_rgba(249,115,22,0.25)]">
        <button type="button"
          className="cursor-pointer"
          onClick={() => {
            if (!isSidebarOpen) setIsSidebarOpen(true);
            else setIsSidebarClosing(!isSidebarClosing);
          }}>
          <PanelLeft size={20} />
        </button>
        <Flame size={22} className="text-orange-500" fill="currentColor" />
        <h1 className="phoenix-text text-lg font-bold tracking-wide">PHOENIX AI</h1>
      </header>
      <div className="flex min-h-0 flex-1">
        <div className="relative flex min-w-0 flex-1 flex-col">

          <main className="flex-1 overflow-y-auto px-3 py-4 sm:px-4 sm:py-6 scrollbar-none">
            <div className="mx-auto flex max-w-2xl flex-col gap-4">
              {messages.map((msg, idx) => (
                <div className={`animate_message py-2 px-4 sm:px-5 my-1 rounded-[18px] w-max max-w-[90%] sm:max-w-[80%] text-sm ${msg.role === "user" ? "phoenix-gradient text-white ml-auto shadow-sm" : "bg-zinc-800 border border-zinc-700 text-zinc-100 shadow-sm"}`}
                  key={idx}
                  onContextMenu={(e) => handleContextMenu(e, idx)}
                >
                  <div className="space-y-4 py-1 font-medium max-w-full overflow-hidden wrap-break-word">
                    {msg.role === "assistant" ?
                      <Markdown>{msg.content}</Markdown>
                      :
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    }
                  </div>
                </div>
              ))}
              {
                isThinking && (
                  <div className="flex justify-start">
                    <div className="border border-orange-500/30 text-orange-300 rounded-2xl px-4 py-2 text-sm max-w-[80%] rounded-tl-none animate-pulse">
                      Phoenix is rising...
                    </div>
                  </div>
                )
              }
              <div ref={messageRef} />
            </div>
            {menu && (
              <div className="fixed z-50" style={{ left: menu.x, top: menu.y }}
                ref={sideButtonRef}
              >
                <button
                  type="button"
                  className="rounded-md border border-orange-500/40 bg-zinc-800 px-3 py-2 text-sm text-orange-100 shadow-lg hover:bg-orange-500/20 cursor-pointer"
                  onClick={async () => {
                    if (!activeChatId) return;
                    try {
                      const res = await fetch(`/api/chats/${activeChatId}/threads`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(
                          {
                            messageIndex: menu.messageIndex,
                            selected_text: menu.text,
                          }),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        console.error("Thread creation failed:", data.message);
                        return;
                      }
                      SideSetSelectedText(menu.text);
                      setMainMessageIndex(menu.messageIndex);
                      setActiveThreadId(data.thread.id);
                      setSideChatOpen(true);
                      setMenu(null);
                    }
                    catch (error) {
                      console.error("Threads creation failed:", error);
                    }
                  }}

                >
                  Ask about this
                </button>
              </div>
            )}
          </main>


          <form className={`w-full px-3 py-3 sm:px-4 sm:py-4 ${messages.length === 0 ? "absolute left-0 top-1/2 -translate-y-1/2" : "mt-auto"
            }`}
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <div className={`mx-auto flex max-w-2xl gap-2 rounded-3xl bg-zinc-800 p-2 ${userInput.length === 0 ? "items-center" : "items-end"
              }`}>
              <textarea
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
                id="message-input"
                rows={1}
                value={userInput}
                onChange={handleChange}
                placeholder="Ask Phoenix anything..."
                className="max-h-50 min-h-10 flex-1 resize-none overflow-y-auto bg-transparent px-3 py-2.5 text-base sm:text-sm leading-5 text-zinc-100 outline-none placeholder:text-zinc-500 scrollbar-none"
              />
              {isThinking ?
                <button
                  type="submit"
                  className="phoenix-gradient rounded-full p-3 text-sm font-medium text-white"
                >

                  <Square size={16} strokeWidth={3} fill="currentColor" className="rounded-full" />

                </button>
                :
                <button
                  type="submit"
                  className="phoenix-gradient rounded-full px-5 py-2 sm:px-7 text-sm font-medium text-white"
                >
                  <Send size={15} className="cursor-pointer" />

                </button>

              }

            </div>
          </form>
        </div>
        {sideChatOpen && (
          <SideChatWindow
            chatId={activeChatId!}
            threadId={activeThreadId!}
            onClose={() => setSideChatOpen(false)}
            sideSelectedText={sideSelectedText}
            mainMessages={messages}
            messageIndex={mainMessageIndex}
            messages={activeChat?.threads.find((t) => t.id === activeThreadId)?.messages ?? []}
            onUpdateMessages={(newMessages) => updateThreadMessages(activeChatId!, activeThreadId!, newMessages)}
            key={activeThreadId}
          />
        )
        }
        {
          isSidebarOpen && (
            <Sidebar
              mobileRef={mobileRef}
              isClosing={isSidebarClosing}
              onRequestClose={() => setIsSidebarClosing(true)}
              onClosed={() => { setIsSidebarOpen(false); setIsSidebarClosing(false); }}
              chats={chats}
              activeChatId={activeChatId}
              onSelectChat={(id) => { setActiveChatId(id); setSideChatOpen(false) }}
              onNewChat={() => { setActiveChatId(null); setSideChatOpen(false) }}
              onSelectThread={async (chatId, thread) => {
                if (!thread.branch) return;
                if (thread.messages.length === 0) {
                  await loadThreadMessages(chatId, thread.id)
                }
                setActiveChatId(chatId);
                setActiveThreadId(thread.id);
                SideSetSelectedText(thread.branch.selectedText);
                setMainMessageIndex(thread.branch.messageIndex);
                setSideChatOpen(true);
              }}
              user={user}
              authLoading={authLoading}
              onLoginClick={() => setShowLogin(true)}
              onSignOut={handleSignOut}

            />
          )
        }
      </div>
      {showLogin && !user && <RegisterOrLogin onClose={() => setShowLogin(false)} />}
    </div>
  );
}

