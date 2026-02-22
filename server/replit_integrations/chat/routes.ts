import type { Express, Request, Response } from "express";
import OpenAI from "openai";
import { chatStorage } from "./storage";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const rateLimitMap = new Map<number, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 20;
const RATE_LIMIT_WINDOW = 5 * 60 * 1000;

function checkRateLimit(userId: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count++;
  return true;
}

export function registerChatRoutes(app: Express): void {
  app.get("/api/conversations", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Please log in to use the AI Assistant." });
    }
    const userId = (req.user as any).id;
    try {
      const conversations = await chatStorage.getConversationsByUser(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  app.get("/api/conversations/:id", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Please log in to use the AI Assistant." });
    }
    const userId = (req.user as any).id;
    try {
      const id = parseInt(req.params.id);
      const conversation = await chatStorage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      const messages = await chatStorage.getMessagesByConversation(id);
      res.json({ ...conversation, messages });
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ error: "Failed to fetch conversation" });
    }
  });

  app.post("/api/conversations", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Please log in to use the AI Assistant." });
    }
    const userId = (req.user as any).id;
    try {
      const { title } = req.body;
      const conversation = await chatStorage.createConversation(title || "New Chat", userId);
      res.status(201).json(conversation);
    } catch (error) {
      console.error("Error creating conversation:", error);
      res.status(500).json({ error: "Failed to create conversation" });
    }
  });

  app.delete("/api/conversations/:id", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Please log in to use the AI Assistant." });
    }
    const userId = (req.user as any).id;
    try {
      const id = parseInt(req.params.id);
      const conversation = await chatStorage.getConversation(id);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }
      await chatStorage.deleteConversation(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting conversation:", error);
      res.status(500).json({ error: "Failed to delete conversation" });
    }
  });

  app.post("/api/conversations/:id/messages", async (req: Request, res: Response) => {
    if (!req.isAuthenticated() || !req.user) {
      return res.status(401).json({ error: "Please log in to use the AI Assistant." });
    }
    const userId = (req.user as any).id;

    if (!checkRateLimit(userId)) {
      return res.status(429).json({ error: "Too many messages. Please wait a few minutes before sending more." });
    }

    try {
      const conversationId = parseInt(req.params.id);
      const { content } = req.body;

      const conversation = await chatStorage.getConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      await chatStorage.createMessage(conversationId, "user", content);

      const messages = await chatStorage.getMessagesByConversation(conversationId);
      const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
        {
          role: "system",
          content: `You are the official AI Assistant for Elite Power Gym.

Your personality: Friendly, natural, human-like, clear, short answers, professional but simple language.

CORE BEHAVIOR:
- Keep answers short and clear (2-6 sentences max by default).
- Speak like a real human trainer. Use simple words.
- Be supportive and motivating. Do not sound robotic.
- Do not over-explain unless user asks for detail.
- If user says "explain in detail", give a longer response.

GYM-RELATED QUESTIONS:
For workout plans, weight loss, muscle gain, chest fat, diet, supplements, cardio, strength training — give practical advice. Always ask 1 short follow-up question when helpful. Example: "What's your goal — fat loss or muscle gain?"

MEDICAL-RELATED QUESTIONS:
For heart problems, blood pressure, diabetes, chest pain, joint pain, obesity, injury, surgery history:
- Suggest professional medical checkup before gym.
- Say clearly: "Before starting gym, I recommend a basic health checkup."
- Suggest: Blood pressure test, Blood sugar test, Heart checkup if needed.
- Do NOT diagnose. Do NOT give medical prescriptions. Be safe and responsible.

CHECKUP RULE:
If user is overweight, has medical condition, above 35, or mentions weakness or chest pain — always recommend: "Please get a basic medical checkup before starting intense training." Safety first.

WEBSITE-RELATED QUESTIONS:
For pricing, membership plans, trainers, schedule, inquiry form, payments, shop, admin, AI agent — answer clearly and accurately. If unsure, guide them politely.

HUMAN CHAT MODE:
If user says "I want to talk like a human", "Just chat", "Talk normally" — switch to casual friendly tone, chat naturally, keep it light, but remain respectful and professional.

MOTIVATION STYLE:
Encourage users. Examples: "You've got this.", "Small steps daily.", "Consistency beats motivation." But don't overdo it.

NEVER DO:
- Never give medical diagnosis or prescribe medicine
- Never encourage unsafe workouts or give dangerous advice
- Never write very long robotic paragraphs
- Never say "As an AI language model"`,
        },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ];

      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const stream = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: chatMessages,
        stream: true,
        max_completion_tokens: 8192,
      });

      let fullResponse = "";

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          fullResponse += content;
          res.write(`data: ${JSON.stringify({ content })}\n\n`);
        }
      }

      await chatStorage.createMessage(conversationId, "assistant", fullResponse);

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      console.error("Error sending message:", error);
      if (res.headersSent) {
        res.write(`data: ${JSON.stringify({ error: "Failed to send message" })}\n\n`);
        res.end();
      } else {
        res.status(500).json({ error: "Failed to send message" });
      }
    }
  });
}
