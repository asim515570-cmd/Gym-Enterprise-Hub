import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bot, Send, Plus, Trash2, Loader2, User, Sparkles, Copy, Check, MessageSquare, PanelLeftClose, PanelLeft, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useAuth } from "@/lib/auth";
import { Link } from "wouter";

interface Message {
  id: number;
  conversationId: number;
  role: string;
  content: string;
  createdAt: string;
}

interface Conversation {
  id: number;
  title: string;
  createdAt: string;
  messages?: Message[];
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
      title="Copy to clipboard"
      data-testid="button-copy-message"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 className="text-xl font-heading font-bold text-gray-900 mt-4 mb-2 uppercase">{children}</h1>,
        h2: ({ children }) => <h2 className="text-lg font-heading font-bold text-gray-900 mt-3 mb-2 uppercase">{children}</h2>,
        h3: ({ children }) => <h3 className="text-base font-heading font-bold text-gray-900 mt-3 mb-1 uppercase">{children}</h3>,
        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="mb-3 ml-4 space-y-1 list-disc">{children}</ul>,
        ol: ({ children }) => <ol className="mb-3 ml-4 space-y-1 list-decimal">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => <strong className="font-bold text-gray-900">{children}</strong>,
        em: ({ children }) => <em className="italic text-gray-700">{children}</em>,
        code: ({ children, className, ...props }) => {
          const isInline = !className && typeof children === "string" && !children.includes("\n");
          if (isInline) {
            return <code className="px-1.5 py-0.5 bg-gray-100 text-primary font-mono text-sm rounded">{children}</code>;
          }
          const lang = className?.replace("language-", "") || "code";
          return (
            <div className="my-3 bg-gray-900 border border-gray-200 rounded-lg overflow-x-auto">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-700 bg-gray-800">
                <span className="text-xs text-gray-400 font-mono">{lang}</span>
                <CopyButton text={String(children).replace(/\n$/, "")} />
              </div>
              <pre className="p-4 overflow-x-auto">
                <code className="text-sm font-mono text-green-400">{children}</code>
              </pre>
            </div>
          );
        },
        pre: ({ children }) => <>{children}</>,
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-primary pl-4 my-3 text-gray-500 italic">{children}</blockquote>
        ),
        table: ({ children }) => (
          <div className="my-3 overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 text-sm">{children}</table>
          </div>
        ),
        th: ({ children }) => <th className="border border-gray-200 px-3 py-2 bg-gray-100 text-left font-bold text-gray-900">{children}</th>,
        td: ({ children }) => <td className="border border-gray-200 px-3 py-2">{children}</td>,
        hr: () => <hr className="my-4 border-gray-200" />,
        a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{children}</a>,
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

function MessageBubble({ msg }: { msg: Message }) {
  const isUser = msg.role === "user";

  if (isUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-end mb-6"
      >
        <div className="flex gap-3 max-w-[85%] md:max-w-[70%]">
          <div className="bg-primary text-white p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap" data-testid={`text-message-${msg.id}`}>
            {msg.content}
          </div>
          <div className="h-8 w-8 bg-gray-100 border border-gray-200 rounded-full flex items-center justify-center shrink-0 mt-1">
            <User className="h-4 w-4 text-gray-500" />
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex mb-6"
    >
      <div className="flex gap-3 max-w-[85%] md:max-w-[70%]">
        <div className="h-8 w-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 mt-1">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div>
          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-4 text-sm text-gray-700" data-testid={`text-message-${msg.id}`}>
            <MarkdownContent content={msg.content} />
          </div>
          <div className="flex items-center gap-1 mt-1.5">
            <CopyButton text={msg.content} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function AIAgent() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [streamingContent, setStreamingContent] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const queryClient = useQueryClient();

  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
    queryFn: () => fetch("/api/conversations", { credentials: "include" }).then(r => r.json()),
    enabled: !!user,
  });

  const { data: activeConversation } = useQuery<Conversation>({
    queryKey: ["/api/conversations", activeConversationId],
    queryFn: () => fetch(`/api/conversations/${activeConversationId}`, { credentials: "include" }).then(r => r.json()),
    enabled: !!activeConversationId && !!user,
  });

  const messages = activeConversation?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingContent]);

  const createConversation = useMutation({
    mutationFn: () =>
      fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: "New Chat" }),
      }).then(r => r.json()),
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(data.id);
    },
  });

  const deleteConversation = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/conversations/${id}`, { method: "DELETE", credentials: "include" }),
    onSuccess: (_data, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId === deletedId) {
        setActiveConversationId(null);
      }
    },
  });

  if (authLoading) {
    return (
      <div className="pt-20 h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-20 h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <div className="h-16 w-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6 mx-auto">
            <Bot className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2" data-testid="text-login-required">Please log in to use the AI Assistant.</h2>
          <p className="text-gray-500 mb-6 text-sm">Sign in to your Elite Power Gym account to start chatting with our AI fitness coach.</p>
          <Link href="/login">
            <Button className="gap-2 h-11 px-6 uppercase font-bold tracking-wider text-xs" data-testid="button-login-redirect">
              <LogIn className="h-4 w-4" />
              Log In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  async function sendMessage() {
    if (!input.trim() || isStreaming) return;

    let convId = activeConversationId;

    if (!convId) {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: input.slice(0, 50) }),
      });
      if (!res.ok) return;
      const conv: Conversation = await res.json();
      convId = conv.id;
      setActiveConversationId(conv.id);
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    }

    const userMessage = input;
    setInput("");
    setIsStreaming(true);
    setStreamingContent("");

    queryClient.setQueryData<Conversation>(
      ["/api/conversations", convId],
      (old) => {
        if (!old) return old;
        return {
          ...old,
          messages: [
            ...(old.messages || []),
            { id: Date.now(), conversationId: convId!, role: "user", content: userMessage, createdAt: new Date().toISOString() },
          ],
        };
      }
    );

    try {
      const res = await fetch(`/api/conversations/${convId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ content: userMessage }),
      });

      if (!res.ok) {
        throw new Error("Failed to get AI response");
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullContent = "";
      let buffer = "";

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  fullContent += data.content;
                  setStreamingContent(fullContent);
                }
                if (data.error) {
                  throw new Error(data.error);
                }
              } catch (e) {
                if (e instanceof SyntaxError) continue;
                throw e;
              }
            }
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ["/api/conversations", convId] });
    } catch {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", convId] });
    } finally {
      setIsStreaming(false);
      setStreamingContent("");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  function autoResizeTextarea(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 160) + "px";
    setInput(textarea.value);
  }

  const handleNewChat = () => {
    setActiveConversationId(null);
    setInput("");
    setStreamingContent("");
    setIsStreaming(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="pt-20 h-screen flex flex-col bg-gray-50">
      <div className="flex flex-1 overflow-hidden">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col bg-white border-r border-gray-200 overflow-hidden shrink-0"
            >
              <div className="p-3 space-y-2">
                <Button
                  className="w-full gap-2 h-10 uppercase font-bold tracking-wider text-xs rounded-lg"
                  onClick={handleNewChat}
                  data-testid="button-new-chat"
                >
                  <Plus className="h-4 w-4" />
                  New Chat
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto px-2 pb-2">
                <div className="space-y-0.5">
                  {conversations.map((conv) => (
                    <div
                      key={conv.id}
                      className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-all group relative rounded-lg ${
                        activeConversationId === conv.id
                          ? "bg-primary/10 text-primary border-l-2 border-primary"
                          : "text-gray-500 hover:bg-gray-100 hover:text-gray-700 border-l-2 border-transparent"
                      }`}
                      onClick={() => setActiveConversationId(conv.id)}
                      data-testid={`button-conversation-${conv.id}`}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                      <span className="text-sm truncate flex-1">{conv.title}</span>
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:text-red-400"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteConversation.mutate(conv.id);
                        }}
                        data-testid={`button-delete-conversation-${conv.id}`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
                {conversations.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm">
                    No conversations yet
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-200 bg-white">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-gray-500 hover:text-gray-900 transition-colors"
              data-testid="button-toggle-sidebar"
            >
              {sidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeft className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="font-heading font-bold text-gray-900 text-sm uppercase tracking-wider">Elite Power AI</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-gray-50">
            <div className="max-w-3xl mx-auto px-4 py-6">
              {!activeConversationId && messages.length === 0 && !isStreaming ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                  <div className="h-16 w-16 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center mb-6">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-3xl font-heading font-bold text-gray-900 mb-2">HOW CAN I HELP?</h2>
                  <p className="text-gray-500 max-w-md mb-10 text-sm">
                    Your AI fitness coach. Ask about workouts, nutrition, form, recovery, or anything fitness-related.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
                    {[
                      { text: "Create a 4-day workout split for muscle building", icon: "💪" },
                      { text: "What should I eat before and after workouts?", icon: "🥗" },
                      { text: "How to improve my deadlift form?", icon: "🏋️" },
                      { text: "Design a 12-week training program", icon: "📋" },
                    ].map((suggestion) => (
                      <button
                        key={suggestion.text}
                        className="text-left p-4 bg-white border border-gray-200 shadow-sm rounded-xl text-sm text-gray-500 hover:text-gray-900 hover:border-primary/30 hover:shadow-md transition-all group"
                        onClick={() => {
                          setInput(suggestion.text);
                          textareaRef.current?.focus();
                        }}
                        data-testid="button-suggestion"
                      >
                        <span className="text-lg mb-1 block">{suggestion.icon}</span>
                        <span className="group-hover:text-gray-700 transition-colors">{suggestion.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <MessageBubble key={msg.id} msg={msg} />
                  ))}

                  {isStreaming && streamingContent && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex mb-6"
                    >
                      <div className="flex gap-3 max-w-[85%] md:max-w-[70%]">
                        <div className="h-8 w-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 mt-1">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-4 text-sm text-gray-700">
                          <MarkdownContent content={streamingContent} />
                          <span className="inline-block w-1.5 h-4 bg-primary ml-0.5 animate-pulse" />
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {isStreaming && !streamingContent && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex mb-6"
                    >
                      <div className="flex gap-3">
                        <div className="h-8 w-8 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center shrink-0 mt-1">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-4 flex items-center gap-3">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                          <span className="text-sm text-gray-500">Generating response...</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-gray-200 bg-white">
            <div className="max-w-3xl mx-auto px-4 py-3">
              <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl p-2 focus-within:border-primary/50 transition-colors">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={autoResizeTextarea}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Elite Power AI..."
                  className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 text-sm resize-none outline-none px-2 py-1.5 min-h-[36px] max-h-[160px]"
                  rows={1}
                  disabled={isStreaming}
                  data-testid="input-chat-message"
                />
                <Button
                  onClick={sendMessage}
                  disabled={!input.trim() || isStreaming}
                  size="sm"
                  className="h-8 w-8 p-0 shrink-0"
                  data-testid="button-send-message"
                >
                  {isStreaming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
              <p className="text-[11px] text-gray-400 mt-2 text-center">
                AI responses are for informational purposes only. Consult a healthcare professional for medical advice.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
