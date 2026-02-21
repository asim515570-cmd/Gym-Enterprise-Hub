import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bot, Send, Plus, Trash2, Loader2, User, Sparkles, Copy, Check, MessageSquare, PanelLeftClose, PanelLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
      className="p-1.5 text-zinc-500 hover:text-zinc-300 transition-colors"
      title="Copy to clipboard"
      data-testid="button-copy-message"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h1: ({ children }) => <h1 className="text-xl font-heading font-bold text-white mt-4 mb-2 uppercase">{children}</h1>,
        h2: ({ children }) => <h2 className="text-lg font-heading font-bold text-white mt-3 mb-2 uppercase">{children}</h2>,
        h3: ({ children }) => <h3 className="text-base font-heading font-bold text-white mt-3 mb-1 uppercase">{children}</h3>,
        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
        ul: ({ children }) => <ul className="mb-3 ml-4 space-y-1 list-disc">{children}</ul>,
        ol: ({ children }) => <ol className="mb-3 ml-4 space-y-1 list-decimal">{children}</ol>,
        li: ({ children }) => <li className="leading-relaxed">{children}</li>,
        strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
        em: ({ children }) => <em className="italic text-zinc-300">{children}</em>,
        code: ({ children, className, ...props }) => {
          const isInline = !className && typeof children === "string" && !children.includes("\n");
          if (isInline) {
            return <code className="px-1.5 py-0.5 bg-zinc-800 text-primary font-mono text-sm">{children}</code>;
          }
          const lang = className?.replace("language-", "") || "code";
          return (
            <div className="my-3 bg-black border border-white/10 overflow-x-auto">
              <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 bg-zinc-900/50">
                <span className="text-xs text-zinc-500 font-mono">{lang}</span>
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
          <blockquote className="border-l-2 border-primary pl-4 my-3 text-zinc-400 italic">{children}</blockquote>
        ),
        table: ({ children }) => (
          <div className="my-3 overflow-x-auto">
            <table className="w-full border-collapse border border-white/10 text-sm">{children}</table>
          </div>
        ),
        th: ({ children }) => <th className="border border-white/10 px-3 py-2 bg-zinc-800 text-left font-bold text-white">{children}</th>,
        td: ({ children }) => <td className="border border-white/10 px-3 py-2">{children}</td>,
        hr: () => <hr className="my-4 border-white/10" />,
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
          <div className="bg-primary/90 text-white p-4 text-sm leading-relaxed whitespace-pre-wrap" data-testid={`text-message-${msg.id}`}>
            {msg.content}
          </div>
          <div className="h-8 w-8 bg-zinc-800 border border-white/10 flex items-center justify-center shrink-0 mt-1">
            <User className="h-4 w-4 text-zinc-400" />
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
        <div className="h-8 w-8 bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-1">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div>
          <div className="bg-zinc-800/60 border border-white/5 p-4 text-sm text-zinc-300" data-testid={`text-message-${msg.id}`}>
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
    queryFn: () => fetch("/api/conversations").then(r => r.json()),
  });

  const { data: activeConversation } = useQuery<Conversation>({
    queryKey: ["/api/conversations", activeConversationId],
    queryFn: () => fetch(`/api/conversations/${activeConversationId}`).then(r => r.json()),
    enabled: !!activeConversationId,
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
        body: JSON.stringify({ title: "New Chat" }),
      }).then(r => r.json()),
    onSuccess: (data: Conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveConversationId(data.id);
    },
  });

  const deleteConversation = useMutation({
    mutationFn: (id: number) =>
      fetch(`/api/conversations/${id}`, { method: "DELETE" }),
    onSuccess: (_data, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      if (activeConversationId === deletedId) {
        setActiveConversationId(null);
      }
    },
  });

  async function sendMessage() {
    if (!input.trim() || isStreaming) return;

    let convId = activeConversationId;

    if (!convId) {
      const res = await fetch("/api/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    <div className="pt-20 h-screen flex flex-col bg-zinc-950">
      <div className="flex flex-1 overflow-hidden">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col bg-zinc-900 border-r border-white/5 overflow-hidden shrink-0"
            >
              <div className="p-3 space-y-2">
                <Button
                  className="w-full gap-2 h-10 uppercase font-bold tracking-wider text-xs"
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
                      className={`flex items-center gap-2 px-3 py-2.5 cursor-pointer transition-all group relative ${
                        activeConversationId === conv.id
                          ? "bg-primary/10 text-white border-l-2 border-primary"
                          : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200 border-l-2 border-transparent"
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
                  <div className="text-center py-8 text-zinc-600 text-sm">
                    No conversations yet
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center gap-3 px-4 py-2 border-b border-white/5 bg-zinc-900/50">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 text-zinc-400 hover:text-white transition-colors"
              data-testid="button-toggle-sidebar"
            >
              {sidebarOpen ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeft className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="font-heading font-bold text-white text-sm uppercase tracking-wider">IronForge AI</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-4 py-6">
              {!activeConversationId && messages.length === 0 && !isStreaming ? (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                  <div className="h-16 w-16 bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                    <Bot className="h-8 w-8 text-primary" />
                  </div>
                  <h2 className="text-3xl font-heading font-bold text-white mb-2">HOW CAN I HELP?</h2>
                  <p className="text-zinc-500 max-w-md mb-10 text-sm">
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
                        className="text-left p-4 bg-zinc-900 border border-white/5 text-sm text-zinc-400 hover:text-white hover:border-primary/30 hover:bg-zinc-800/80 transition-all group"
                        onClick={() => {
                          setInput(suggestion.text);
                          textareaRef.current?.focus();
                        }}
                        data-testid="button-suggestion"
                      >
                        <span className="text-lg mb-1 block">{suggestion.icon}</span>
                        <span className="group-hover:text-zinc-200 transition-colors">{suggestion.text}</span>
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
                        <div className="h-8 w-8 bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-1">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-zinc-800/60 border border-white/5 p-4 text-sm text-zinc-300">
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
                        <div className="h-8 w-8 bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-1">
                          <Bot className="h-4 w-4 text-primary" />
                        </div>
                        <div className="bg-zinc-800/60 border border-white/5 p-4 flex items-center gap-3">
                          <div className="flex gap-1">
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                            <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                          </div>
                          <span className="text-sm text-zinc-500">Generating response...</span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>

          <div className="border-t border-white/5 bg-zinc-900/50">
            <div className="max-w-3xl mx-auto px-4 py-3">
              <div className="flex items-end gap-2 bg-zinc-800 border border-white/10 p-2 focus-within:border-primary/30 transition-colors">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={autoResizeTextarea}
                  onKeyDown={handleKeyDown}
                  placeholder="Message IronForge AI..."
                  className="flex-1 bg-transparent text-white placeholder-zinc-500 text-sm resize-none outline-none px-2 py-1.5 min-h-[36px] max-h-[160px]"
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
              <p className="text-[11px] text-zinc-600 mt-2 text-center">
                AI responses are for informational purposes only. Consult a healthcare professional for medical advice.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
