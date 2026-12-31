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
      <div className="pb-6 border-b border-[var(--border-main)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="font-mono text-xs text-[var(--text-muted)]">Direct messaging</p>
          <h1 className="scene-display text-5xl text-[var(--text-main)]">
            Messages
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            1-on-1 conversations between members, certified coaches, and support administrators.
          </p>
        </div>

        <button
          onClick={() => {
            setModalSearch("");
            setManualEmail("");
            setShowNewChatModal(true);
          }}
          className="btn-studio-primary self-start sm:self-end h-10 px-4 text-sm inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} /> Start new chat
        </button>
      </div>

      {/* Main Chat Interface */}
      <div className="h-[680px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Sidebar: Conversations List (4 cols) */}
        <div className="md:col-span-4 border-r border-[var(--border-main)] flex flex-col justify-between h-full bg-[var(--bg-deep)]">
          <div className="p-4 border-b border-[var(--border-main)] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search chats or contacts"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-8 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-main)] text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-main)]">
            {loading ? (
              <div className="p-8 text-center">
                <div className="w-5 h-5 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin mx-auto" />
              </div>
            ) : filteredConversations.length === 0 && matchedNewTrainers.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <MessageSquare className="w-7 h-7 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
                <p className="text-xs text-[var(--text-secondary)]">
                  {searchQuery ? `No chats found matching "${searchQuery}"` : "No active conversations yet."}
                </p>
                <button
                  onClick={() => setShowNewChatModal(true)}
                  className="btn-studio-secondary h-8 px-3 text-xs inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={1.5} /> Start chat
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
                          ? "bg-[var(--bg-elevated)] border-l-2 border-[var(--accent)]"
                          : "hover:bg-[var(--bg-surface)]"
                      }`}
                    >
                      <div className="relative shrink-0">
                        <img
                          src={
                            other?.image ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              other?.name || "User"
                            )}&background=1b1b1e&color=f2ede4`
                          }
                          alt={other?.name}
                          className="w-10 h-10 rounded-lg object-cover grayscale"
                        />
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--positive)] border-2 border-[var(--bg-deep)] absolute -bottom-0.5 -right-0.5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5 gap-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <h4 className="text-xs font-medium text-[var(--text-main)] truncate">
                              {other?.name || "Participant"}
                            </h4>
                            <span
                              className={`font-mono text-[10px] shrink-0 capitalize ${
                                other?.role === "admin"
                                  ? "text-[var(--accent)]"
                                  : other?.role === "trainer"
                                  ? "text-[var(--text-secondary)]"
                                  : "text-[var(--text-muted)]"
                              }`}
                            >
                              {other?.role === "admin"
                                ? "Admin"
                                : other?.role === "trainer"
                                ? "Coach"
                                : "Member"}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0 tabular-nums">
                            {conv.lastMessageAt
                              ? new Date(conv.lastMessageAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : ""}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-muted)] truncate">
                          {conv.lastMessage || "Start conversation"}
                        </p>
                      </div>

                      {unread > 0 && (
                        <span className="w-5 h-5 rounded-md bg-[var(--accent)] text-[#f2ede4] font-mono font-medium text-[10px] flex items-center justify-center shrink-0 tabular-nums">
                          {unread}
                        </span>
                      )}
                    </button>
                  );
                })}

                {/* Search Result: Matching Contacts */}
                {matchedNewTrainers.length > 0 && (
                  <div className="p-3 bg-[var(--bg-surface)] border-t border-[var(--border-main)]">
                    <span className="font-mono text-[11px] text-[var(--text-muted)] block mb-2 px-1">
                      Matching contacts
                    </span>
                    <div className="space-y-1.5">
                      {matchedNewTrainers.map((coach) => (
                        <div
                          key={coach.email}
                          className="p-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={coach.image}
                              alt={coach.name}
                              className="w-8 h-8 rounded-md object-cover grayscale"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[var(--text-main)] truncate">
                                {coach.name}
                              </p>
                              <p className="text-[11px] text-[var(--text-muted)] truncate">
                                {coach.specialty || coach.title}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => startConversation(coach)}
                            className="btn-studio-primary h-7 px-2.5 text-[11px] shrink-0"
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
        <div className="md:col-span-8 flex flex-col justify-between h-full bg-[var(--bg-surface)]">
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className="px-6 py-4 border-b border-[var(--border-main)] flex items-center justify-between bg-[var(--bg-surface)]">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={
                      activeOtherUser?.image ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        activeOtherUser?.name || "User"
                      )}&background=1b1b1e&color=f2ede4`
                    }
                    alt={activeOtherUser?.name}
                    className="w-10 h-10 rounded-lg object-cover grayscale shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-[var(--text-main)] flex items-center gap-2">
                      <span className="truncate">{activeOtherUser?.name || "Participant"}</span>
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded-md border border-[var(--border-main)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] shrink-0">
                        {activeOtherUser?.role === "admin"
                          ? "Admin support"
                          : activeOtherUser?.role === "trainer"
                          ? "Certified coach"
                          : "Member"}
                      </span>
                    </h3>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--positive)]" />
                      {activeOtherUser?.email}
                    </span>
                  </div>
                </div>

                <Link
                  href="/classes"
                  className="h-9 w-9 rounded-lg border border-[var(--border-main)] hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)] inline-flex items-center justify-center transition-colors shrink-0"
                  title="View classes"
                  aria-label="View classes"
                >
                  <Info className="w-4 h-4" strokeWidth={1.5} />
                </Link>
              </div>

              {/* Messages History Feed */}
              <div
                ref={messagesContainerRef}
                className="flex-1 p-6 overflow-y-auto space-y-4 bg-[var(--bg-main)]"
              >
                {messages.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-2">
                    <MessageSquare className="w-7 h-7 text-[var(--text-muted)]" strokeWidth={1.5} />
                    <p className="text-xs text-[var(--text-secondary)] max-w-sm">
                      Send a message to {activeOtherUser?.name || "your coach"} about training routines, nutrition plans, or session form.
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
                          className={`px-4 py-3 rounded-xl text-xs space-y-1.5 ${
                            isMe
                              ? "bg-[var(--text-main)] text-[var(--bg-main)] rounded-tr-sm"
                              : "bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-main)] rounded-tl-sm"
                          }`}
                        >
                          <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                          <span
                            className={`text-[10px] block text-right font-mono tabular-nums ${
                              isMe ? "opacity-60" : "text-[var(--text-muted)]"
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
                className="p-4 border-t border-[var(--border-main)] flex items-center gap-3 bg-[var(--bg-surface)]"
              >
                <input
                  type="text"
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  placeholder="Write a message"
                  className="flex-1 h-11 px-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                />
                <button
                  type="submit"
                  disabled={!newMsg.trim() || sending}
                  className="btn-studio-primary h-11 px-5 text-xs inline-flex items-center gap-2 disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
              <MessageSquare className="w-8 h-8 text-[var(--text-muted)]" strokeWidth={1.5} />
              <div className="space-y-1">
                <h3 className="text-base font-medium text-[var(--text-main)]">
                  Select a conversation
                </h3>
                <p className="text-xs text-[var(--text-secondary)] max-w-sm">
                  Choose a thread from the sidebar or start a new conversation.
                </p>
              </div>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="btn-studio-primary h-10 px-4 text-xs"
              >
                Start new chat
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Role-Based Contact Selection Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-4 max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between border-b border-[var(--border-main)] pb-4 gap-4">
              <div className="space-y-1">
                <h3 className="text-base font-medium text-[var(--text-main)]">
                  {directory.role === "admin"
                    ? "Start conversation"
                    : directory.role === "trainer"
                    ? "Connect with coaches, members, and admins"
                    : "Message a coach"}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {directory.role === "admin"
                    ? "Select any coach, member, or administrator."
                    : directory.role === "trainer"
                    ? "Message fellow coaches, student members, or administrators."
                    : "Select a certified coach to open a direct channel."}
                </p>
              </div>
              <button
                onClick={() => setShowNewChatModal(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {directory.allowedCategories && directory.allowedCategories.length > 1 && (
              <div className="flex gap-1.5 p-1 bg-[var(--bg-elevated)] rounded-lg border border-[var(--border-main)]">
                {directory.allowedCategories.includes("trainers") && (
                  <button
                    onClick={() => setModalCategory("trainers")}
                    className={`flex-1 h-8 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                      modalCategory === "trainers"
                        ? "bg-[var(--text-main)] text-[var(--bg-main)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Award className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Coaches ({directory.trainers?.length || 0})</span>
                  </button>
                )}
                {directory.allowedCategories.includes("users") && (
                  <button
                    onClick={() => setModalCategory("users")}
                    className={`flex-1 h-8 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                      modalCategory === "users"
                        ? "bg-[var(--text-main)] text-[var(--bg-main)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Members ({directory.users?.length || 0})</span>
                  </button>
                )}
                {directory.allowedCategories.includes("admins") && (
                  <button
                    onClick={() => setModalCategory("admins")}
                    className={`flex-1 h-8 px-2.5 rounded-md text-xs font-medium transition-colors flex items-center justify-center gap-1.5 ${
                      modalCategory === "admins"
                        ? "bg-[var(--text-main)] text-[var(--bg-main)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Admins ({directory.admins?.length || 0})</span>
                  </button>
                )}
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              <input
                type="text"
                placeholder={
                  modalCategory === "trainers"
                    ? "Search coaches by name or specialty"
                    : modalCategory === "users"
                    ? "Search members by name or email"
                    : "Search administrators"
                }
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value)}
                className="w-full h-10 pl-10 pr-9 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
              />
              {modalSearch && (
                <button
                  onClick={() => setModalSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)]"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[220px]">
              {loadingDirectory ? (
                <div className="py-12 text-center space-y-2">
                  <div className="w-5 h-5 border-2 border-[var(--border-strong)] border-t-[var(--accent)] rounded-full animate-spin mx-auto" />
                  <p className="text-xs text-[var(--text-muted)]">Loading contacts</p>
                </div>
              ) : availableContactsInModal.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Users className="w-7 h-7 text-[var(--text-muted)] mx-auto" strokeWidth={1.5} />
                  <p className="text-xs text-[var(--text-secondary)]">
                    No contacts found matching “{modalSearch}”.
                  </p>
                </div>
              ) : (
                availableContactsInModal.map((contact) => {
                  const isAdmin = contact.role === "admin";
                  const isTrainer = contact.role === "trainer";

                  return (
                    <div
                      key={contact.email}
                      className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] hover:border-[var(--border-strong)] flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={contact.image}
                          alt={contact.name}
                          className="w-10 h-10 rounded-lg object-cover grayscale shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-medium text-[var(--text-main)] truncate">
                              {contact.name}
                            </h4>
                            <span className="font-mono text-[10px] text-[var(--accent)] shrink-0">
                              {isAdmin ? "Admin" : isTrainer ? "Coach" : "Member"}
                            </span>
                            {contact.classesCount > 0 && (
                              <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0 tabular-nums">
                                {contact.classesCount} {contact.classesCount === 1 ? "class" : "classes"}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {contact.specialty || contact.title || (isTrainer ? "Certified coach" : isAdmin ? "Administrator" : "Member")}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)] truncate font-mono">
                            {contact.email}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => startConversation(contact)}
                        className="btn-studio-primary h-8 px-3 text-xs shrink-0"
                      >
                        Chat
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-3 border-t border-[var(--border-main)] space-y-2">
              <label className="text-xs text-[var(--text-secondary)] flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
                  Connect by email
                </span>
                {directory.role === "user" && (
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    Coaches only
                  </span>
                )}
              </label>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder={
                    directory.role === "user"
                      ? "trainer@pulseforge.com"
                      : "user@domain.com"
                  }
                  value={manualEmail}
                  onChange={(e) => setManualEmail(e.target.value)}
                  className="flex-1 h-9 px-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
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
                  className="btn-studio-secondary h-9 px-4 text-xs shrink-0"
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
