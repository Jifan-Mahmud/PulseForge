"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/context/AppContext";
import Link from "next/link";
import {
  MessageSquare,
  Send,
  User,
  Shield,
  Search,
  CheckCheck,
  Plus,
  Sparkles,
  Phone,
  Video,
  Info,
  X,
  Mail,
  Award,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";

function ChatContent() {
  const { user, apiFetch } = useApp();
  const searchParams = useSearchParams();
  const targetEmailParam = searchParams.get("email");
  const targetNameParam = searchParams.get("name");

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [modalSearch, setModalSearch] = useState("");
  const [manualEmail, setManualEmail] = useState("");
  const [directory, setDirectory] = useState({
    role: "user",
    trainers: [],
    users: [],
    admins: [],
    allowedCategories: ["trainers"],
  });
  const [modalCategory, setModalCategory] = useState("trainers");
  const [loadingDirectory, setLoadingDirectory] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesContainerRef = useRef(null);

  // 1. Fetch role-permitted chat directory
  const fetchDirectory = async () => {
    setLoadingDirectory(true);
    try {
      const res = await apiFetch("/api/chat/directory");
      if (res.ok) {
        const data = await res.json();
        setDirectory(data);
        if (data.allowedCategories && data.allowedCategories.length > 0) {
          setModalCategory(data.allowedCategories[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load chat directory:", err);
    } finally {
      setLoadingDirectory(false);
    }
  };

  useEffect(() => {
    fetchDirectory();
  }, [user?.role]);

  // 2. Fetch user conversations
  const fetchConversations = async () => {
    try {
      const res = await apiFetch("/api/chat/conversations");
      if (res.ok) {
        const data = await res.json();
        setConversations(data);

        // If targetEmailParam is in URL, auto-select or initiate conversation
        if (targetEmailParam) {
          const targetClean = targetEmailParam.toLowerCase().trim();
          const existing = data.find((c) =>
            c.participants?.some(
              (p) => p?.toLowerCase().trim() === targetClean
            )
          );
          if (existing) {
            setActiveConv(existing);
          } else {
            // Auto-start with target
            startConversation(
              {
                email: targetEmailParam,
                name: targetNameParam || "Coach",
                role: "trainer",
              },
              data
            );
          }
        } else if (!activeConv && data.length > 0) {
          setActiveConv(data[0]);
        }
      }
    } catch (err) {
      console.error("Fetch convs error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.email) {
      fetchConversations();
    }
  }, [user?.email, targetEmailParam]);

  // 3. Fetch messages for active conversation
  const fetchMessages = async () => {
    if (!activeConv?._id) return;
    try {
      const res = await apiFetch(`/api/chat/messages/${activeConv._id}`);
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => {
          // Prevent unnecessary state update and re-scroll if messages haven't changed
          if (
            Array.isArray(data) &&
            prev.length === data.length &&
            prev[prev.length - 1]?._id === data[data.length - 1]?._id
          ) {
            return prev;
          }
          return Array.isArray(data) ? data : [];
        });
        // Mark as read
        apiFetch(`/api/chat/read/${activeConv._id}`, { method: "PATCH" });
      }
    } catch (err) {
      console.error("Fetch messages error:", err);
    }
  };

  useEffect(() => {
    fetchMessages();
    // Real-time polling every 3 seconds for active conversation
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [activeConv?._id]);

  // Auto scroll inner chat container ONLY (does NOT jump or scroll the window/page)
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, activeConv?._id]);

  // 4. Send Message
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMsg.trim() || !activeConv?._id || sending) return;

    const textToSend = newMsg.trim();
    setNewMsg("");
    setSending(true);

    // Optimistic UI update
    const optimisticMessage = {
      _id: "temp_" + Date.now(),
      senderEmail: user?.email,
      senderName: user?.name || "Athlete",
      senderImage: user?.image || "",
      text: textToSend,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMessage]);

    try {
      const res = await apiFetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConv._id,
          text: textToSend,
        }),
      });

      if (res.ok) {
        fetchMessages();
        fetchConversations();
      } else {
        toast.error("Failed to deliver message.");
      }
    } catch (err) {
      toast.error("Network error sending message.");
    } finally {
      setSending(false);
    }
  };

  // 5. Start or Open Conversation
  const startConversation = async (coach, currentList = conversations) => {
    if (!coach?.email) return;

    const coachEmail = coach.email.toLowerCase().trim();

    // Check if conversation already exists locally
    const existing = currentList.find((c) =>
      c.participants?.some(
        (p) => p?.toLowerCase().trim() === coachEmail
      )
    );

    if (existing) {
      setActiveConv(existing);
      setShowNewChatModal(false);
      return;
    }

    try {
      const res = await apiFetch("/api/chat/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: coach.email,
          recipientName: coach.name || "Trainer",
          recipientRole: coach.role || "trainer",
          recipientImage: coach.image || "",
        }),
      });

      if (res.ok) {
        const conv = await res.json();
        setShowNewChatModal(false);
        setActiveConv(conv);
        setConversations((prev) => {
          const exists = prev.some((c) => c._id === conv._id);
          return exists ? prev : [conv, ...prev];
        });
        toast.success(`Chat initiated with ${coach.name || coach.email}`);
      } else {
        const errData = await res.json().catch(() => ({}));
        toast.error(errData.message || "Could not initiate conversation.");
      }
    } catch (err) {
      toast.error("Network error initiating chat.");
    }
  };

  // 6. Filtering Active Conversations
  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase().trim();
    const other = c.participantDetails?.find(
      (p) => p.email?.toLowerCase().trim() !== user?.email?.toLowerCase().trim()
    );
    const nameMatch = other?.name?.toLowerCase().includes(query);
    const emailMatch = other?.email?.toLowerCase().includes(query);
    const roleMatch = other?.role?.toLowerCase().includes(query);
    const lastMsgMatch =
      typeof c.lastMessage === "string" &&
      c.lastMessage.toLowerCase().includes(query);
    return Boolean(nameMatch || emailMatch || roleMatch || lastMsgMatch);
  });

  // 7. Find Contacts matching sidebar search (that aren't already active conversations)
  const existingParticipantEmails = new Set(
    conversations.flatMap((c) =>
      (c.participants || []).map((p) => p?.toLowerCase().trim())
    )
  );

  const allDiscoverableContacts = [
    ...(directory.trainers || []),
    ...(directory.users || []),
    ...(directory.admins || []),
  ];

  const matchedNewTrainers = searchQuery.trim()
    ? allDiscoverableContacts.filter((t) => {
        if (t.email?.toLowerCase().trim() === user?.email?.toLowerCase().trim()) return false;
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          t.name?.toLowerCase().includes(q) ||
          t.email?.toLowerCase().includes(q) ||
          t.specialty?.toLowerCase().includes(q) ||
          t.title?.toLowerCase().includes(q);
        return matchesQuery && !existingParticipantEmails.has(t.email?.toLowerCase().trim());
      })
    : [];

  // 8. Filtered Contacts in Modal by Selected Category
  const currentCategoryList =
    modalCategory === "users"
      ? directory.users
      : modalCategory === "admins"
      ? directory.admins
      : directory.trainers;

  const availableContactsInModal = (currentCategoryList || []).filter((contact) => {
    if (contact.email?.toLowerCase().trim() === user?.email?.toLowerCase().trim()) return false;
    if (!modalSearch.trim()) return true;
    const q = modalSearch.toLowerCase().trim();
    return (
      contact.name?.toLowerCase().includes(q) ||
      contact.email?.toLowerCase().includes(q) ||
      contact.specialty?.toLowerCase().includes(q) ||
      contact.title?.toLowerCase().includes(q)
    );
  });

  const activeOtherUser = activeConv?.participantDetails?.find(
    (p) => p.email?.toLowerCase().trim() !== user?.email?.toLowerCase().trim()
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-orange-500" />
            Direct Messages & Coach Support
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time 1-on-1 communication channel between athletes and certified coaches.
          </p>
        </div>

        <button
          onClick={() => {
            setModalSearch("");
            setManualEmail("");
            setShowNewChatModal(true);
          }}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-95 text-white font-bold text-xs shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" /> Start New Chat
        </button>
      </div>

      {/* Main Chat Interface */}
      <div className="h-[680px] rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12">
        {/* Left Sidebar: Conversations List (4 cols) */}
        <div className="md:col-span-4 border-r border-slate-200 dark:border-white/10 flex flex-col justify-between h-full bg-slate-50/50 dark:bg-[#0d121f]">
          <div className="p-4 border-b border-slate-200 dark:border-white/10 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search chats or trainers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/5">
            {loading ? (
              <div className="p-8 text-center">
                <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredConversations.length === 0 && matchedNewTrainers.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {searchQuery ? `No chats found matching "${searchQuery}"` : "No active conversations yet."}
                </p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-bold hover:bg-orange-500/20 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Start chat with a Coach
                </button>
              </div>
            ) : (
              <>
                {/* Active Conversations */}
                {filteredConversations.map((conv) => {
                  const other = conv.participantDetails?.find(
                    (p) => p.email?.toLowerCase().trim() !== user?.email?.toLowerCase().trim()
                  );
                  const isSelected = activeConv?._id === conv._id;
                  const userKey = user?.email?.toLowerCase().trim();
                  const unread = (conv.unread && (conv.unread[userKey] || (userKey && conv.unread[userKey.replace(/\./g, "_")]))) || 0;

                  return (
                    <button
                      key={conv._id}
                      onClick={() => setActiveConv(conv)}
                      className={`w-full p-4 flex items-center gap-3 text-left transition-colors ${
                        isSelected
                          ? "bg-orange-500/10 border-l-4 border-orange-500"
                          : "hover:bg-slate-100/60 dark:hover:bg-white/[0.02]"
                      }`}
                    >
                      <div className="relative">
                        <img
                          src={
                            other?.image ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              other?.name || "User"
                            )}&background=f97316&color=fff`
                          }
                          alt={other?.name}
                          className="w-11 h-11 rounded-2xl object-cover ring-2 ring-slate-200 dark:ring-white/10"
                        />
                        <span className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-[#111827] absolute -bottom-0.5 -right-0.5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {other?.name || "Participant"}
                            </h4>
                            {other?.role === "admin" ? (
                              <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 font-bold border border-purple-500/20 text-[9px] shrink-0">
                                Admin
                              </span>
                            ) : other?.role === "trainer" ? (
                              <span className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 font-bold border border-orange-500/20 text-[9px] shrink-0">
                                Coach
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 text-[9px] shrink-0">
                                Athlete
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                            {conv.lastMessageAt
                              ? new Date(conv.lastMessageAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {conv.lastMessage || "Start conversation..."}
                        </p>
                      </div>

                      {unread > 0 && (
                        <span className="w-5 h-5 rounded-full bg-orange-500 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                          {unread}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Search Result: Found Trainers you haven't chatted with yet */}
                {matchedNewTrainers.length > 0 && (
                  <div className="p-3 bg-orange-500/5 border-t border-orange-500/20">
                    <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider block mb-2 px-1">
                      Certified Coaches Matching "{searchQuery}"
                    </span>
                    <div className="space-y-1.5">
                      {matchedNewTrainers.map((coach) => (
                        <div
                          key={coach.email}
                          className="p-2 rounded-xl bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={coach.image}
                              alt={coach.name}
                              className="w-8 h-8 rounded-xl object-cover"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {coach.name}
                              </p>
                              <p className="text-[10px] text-orange-500 truncate font-medium">
                                {coach.specialty}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => startConversation(coach)}
                            className="px-2.5 py-1 rounded-lg bg-orange-500 text-white text-[10px] font-bold shrink-0 hover:bg-orange-600 transition-colors shadow-sm"
                          >
                            Chat
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Area: Active Message Conversation (8 cols) */}
        <div className="md:col-span-8 flex flex-col justify-between h-full bg-white dark:bg-[#111827]">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="p-4 px-6 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.01]">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={
                        activeOtherUser?.image ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          activeOtherUser?.name || "User"
                        )}&background=f97316&color=fff`
                      }
                      alt={activeOtherUser?.name}
                      className="w-10 h-10 rounded-2xl object-cover ring-2 ring-orange-500/30"
                    />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute bottom-0 right-0" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      {activeOtherUser?.name || "Participant"}
                      {activeOtherUser?.role === "admin" ? (
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 text-[10px] uppercase font-mono font-bold flex items-center gap-1">
                          <Shield className="w-3 h-3 text-purple-400" /> Admin Support
                        </span>
                      ) : activeOtherUser?.role === "trainer" ? (
                        <span className="px-2 py-0.5 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-400 text-[10px] uppercase font-mono font-bold flex items-center gap-1">
                          <Award className="w-3 h-3 text-orange-400" /> Certified Coach
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] uppercase font-mono font-bold flex items-center gap-1">
                          <Users className="w-3 h-3 text-emerald-400" /> Athlete Member
                        </span>
                      )}
                    </h3>
                    <span className="text-[10px] text-emerald-500 dark:text-emerald-400 flex items-center gap-1 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      Live Direct Channel ({activeOtherUser?.email})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/classes"
                    className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors"
                    title="View Platform Classes"
                  >
                    <Info className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Messages History Feed */}
              <div
                ref={messagesContainerRef}
                className="flex-1 p-6 overflow-y-auto space-y-4 bg-[#fafbfe] dark:bg-[#0c101a]"
              >
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2">
                    <Sparkles className="w-8 h-8 text-orange-500/40" />
                    <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                      Say hello to {activeOtherUser?.name || "your coach"}! Inquire about workout routines, nutritional plans, or form corrections.
                    </p>
                  </div>
                ) : (
                  messages.map((m) => {
                    const isMe = m.senderEmail?.toLowerCase().trim() === user?.email?.toLowerCase().trim();
                    return (
                      <div
                        key={m._id}
                        className={`flex gap-3 max-w-[80%] ${
                          isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                        }`}
                      >
                        <div
                          className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                            isMe
                              ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-tr-none shadow-md shadow-orange-500/20"
                              : "bg-white dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10 text-slate-900 dark:text-slate-200 rounded-tl-none shadow-sm"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                          <span
                            className={`text-[9px] block text-right font-mono ${
                              isMe ? "text-orange-100" : "text-slate-400"
                            }`}
                          >
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Message Input Box */}
              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-slate-200 dark:border-white/10 flex items-center gap-3 bg-white dark:bg-[#111827]"
              >
                <input
                  type="text"
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  placeholder="Type a message or workout inquiry..."
                  className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 transition-colors shadow-sm"
                />
                <button
                  type="submit"
                  disabled={!newMsg.trim() || sending}
                  className="p-3 px-5 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:opacity-95 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-orange-500/20 active:scale-95 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 mx-auto shadow-lg shadow-orange-500/10">
                <MessageSquare className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Select a Conversation
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Choose an active chat from the sidebar or click below to connect with any verified coach.
                </p>
              </div>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold text-xs shadow-md shadow-orange-500/20 hover:scale-105 transition-all"
              >
                Browse All Coaches
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Role-Based Contact Selection Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  {directory.role === "admin"
                    ? "Start New Conversation (Admin Portal)"
                    : directory.role === "trainer"
                    ? "Connect with Coaches, Athletes & Admins"
                    : "Connect with a Master Coach"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {directory.role === "admin"
                    ? "Select any coach, athlete member, or platform admin to open a live direct channel:"
                    : directory.role === "trainer"
                    ? "Message fellow coaches, student athletes, or reach out to platform administrators:"
                    : "Select any active certified coach to start a private coaching & Q&A channel:"}
                </p>
              </div>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Selector Tabs for Admins & Trainers */}
            {directory.allowedCategories && directory.allowedCategories.length > 1 && (
              <div className="flex gap-1.5 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl">
                {directory.allowedCategories.includes("trainers") && (
                  <button
                    onClick={() => setModalCategory("trainers")}
                    className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      modalCategory === "trainers"
                        ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    <span>Coaches ({directory.trainers?.length || 0})</span>
                  </button>
                )}
                {directory.allowedCategories.includes("users") && (
                  <button
                    onClick={() => setModalCategory("users")}
                    className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      modalCategory === "users"
                        ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Athletes ({directory.users?.length || 0})</span>
                  </button>
                )}
                {directory.allowedCategories.includes("admins") && (
                  <button
                    onClick={() => setModalCategory("admins")}
                    className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      modalCategory === "admins"
                        ? "bg-purple-600 text-white shadow-md shadow-purple-600/20"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Admins ({directory.admins?.length || 0})</span>
                  </button>
                )}
              </div>
            )}

            {/* Modal Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  modalCategory === "trainers"
                    ? "Search coaches by name, specialty, or email..."
                    : modalCategory === "users"
                    ? "Search athlete members by name or email..."
                    : "Search administrators by name or email..."
                }
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500 shadow-sm"
              />
              {modalSearch && (
                <button
                  onClick={() => setModalSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Contacts Scrollable List */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-[220px]">
              {loadingDirectory ? (
                <div className="py-12 text-center space-y-2">
                  <div className="w-6 h-6 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-slate-400">Loading contacts directory...</p>
                </div>
              ) : availableContactsInModal.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <Users className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No contacts found matching "{modalSearch}".
                  </p>
                </div>
              ) : (
                availableContactsInModal.map((contact) => {
                  const isAdmin = contact.role === "admin";
                  const isTrainer = contact.role === "trainer";

                  return (
                    <div
                      key={contact.email}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/5 hover:border-orange-500/40 flex items-center justify-between transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={contact.image}
                          alt={contact.name}
                          className="w-10 h-10 rounded-2xl object-cover ring-2 ring-orange-500/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {contact.name}
                            </h4>
                            {isAdmin ? (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold shrink-0">
                                Admin Support
                              </span>
                            ) : isTrainer ? (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20 font-bold shrink-0">
                                Coach
                              </span>
                            ) : (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold shrink-0">
                                Athlete
                              </span>
                            )}
                            {contact.classesCount > 0 && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                                {contact.classesCount} {contact.classesCount === 1 ? "Class" : "Classes"}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-orange-600 dark:text-orange-400 font-medium truncate">
                            {contact.specialty || contact.title || (isTrainer ? "Certified Coach" : isAdmin ? "Platform Administrator" : "Registered Member")}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate font-mono">
                            {contact.email}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => startConversation(contact)}
                        className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shadow-md shadow-orange-500/20 active:scale-95 transition-all shrink-0 ml-3"
                      >
                        Chat
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Direct Email Connect Option */}
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-2">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-orange-500" /> Or initiate by email:
                </span>
                {directory.role === "user" && (
                  <span className="text-[10px] text-amber-500 dark:text-amber-400 font-normal">
                    (Coaches only)
                  </span>
                )}
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder={
                    directory.role === "user"
                      ? "trainer@pulseforge.com"
                      : "user@domain.com, trainer@pulseforge.com..."
                  }
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!manualEmail.trim()) {
                      toast.error("Please enter a valid email address");
                      return;
                    }
                    startConversation({
                      email: manualEmail.trim(),
                      name: manualEmail.split("@")[0],
                      role: directory.role === "user" ? "trainer" : "user",
                    });
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-black font-bold text-xs hover:opacity-90 transition-all shrink-0"
                >
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="h-[600px] flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
