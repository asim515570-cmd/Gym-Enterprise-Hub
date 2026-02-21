import type { Express } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { insertUserSchema, loginSchema, insertContactMessageSchema } from "@shared/schema";
import { registerChatRoutes } from "./replit_integrations/chat";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  registerChatRoutes(app);

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0].message });
      }

      const existing = await storage.getUserByEmail(parsed.data.email);
      if (existing) {
        return res.status(400).json({ message: "Email already registered" });
      }

      const hashed = await hashPassword(parsed.data.password);
      const user = await storage.createUser({ ...parsed.data, password: hashed });

      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed after registration" });
        const { password, ...safeUser } = user;
        return res.status(201).json(safeUser);
      });
    } catch (err) {
      return res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return res.status(500).json({ message: "Login failed" });
      if (!user) return res.status(401).json({ message: info?.message || "Invalid credentials" });

      req.login(user, (err) => {
        if (err) return res.status(500).json({ message: "Login failed" });
        const { password, ...safeUser } = user;
        return res.json(safeUser);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ message: "Logout failed" });
      return res.json({ message: "Logged out" });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { password, ...safeUser } = req.user!;
    return res.json(safeUser);
  });

  // Trainers
  app.get("/api/trainers", async (_req, res) => {
    const data = await storage.getTrainers();
    return res.json(data);
  });

  app.get("/api/trainers/:id", async (req, res) => {
    const trainer = await storage.getTrainer(parseInt(req.params.id));
    if (!trainer) return res.status(404).json({ message: "Trainer not found" });
    return res.json(trainer);
  });

  // Classes / Schedule
  app.get("/api/classes", async (_req, res) => {
    const data = await storage.getClasses();
    return res.json(data);
  });

  app.get("/api/classes/day/:day", async (req, res) => {
    const data = await storage.getClassesByDay(req.params.day);
    return res.json(data);
  });

  // Membership Plans
  app.get("/api/plans", async (_req, res) => {
    const data = await storage.getMembershipPlans();
    return res.json(data);
  });

  app.post("/api/membership/select", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { planId } = req.body;
    if (!planId) return res.status(400).json({ message: "Plan ID required" });

    const plan = await storage.getMembershipPlan(planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    const updated = await storage.updateUserMembership(req.user!.id, planId);
    if (!updated) return res.status(500).json({ message: "Failed to update membership" });

    const { password, ...safeUser } = updated;
    return res.json(safeUser);
  });

  // Products
  app.get("/api/products", async (req, res) => {
    const { category } = req.query;
    if (category && category !== "All") {
      const data = await storage.getProductsByCategory(category as string);
      return res.json(data);
    }
    const data = await storage.getProducts();
    return res.json(data);
  });

  // Contact
  app.post("/api/contact", async (req, res) => {
    const parsed = insertContactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }
    const message = await storage.createContactMessage(parsed.data);
    return res.status(201).json({ message: "Message sent successfully", id: message.id });
  });

  // Class Bookings
  app.post("/api/bookings", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { classId } = req.body;
    if (!classId) return res.status(400).json({ message: "Class ID required" });

    const booking = await storage.createClassBooking({
      userId: req.user!.id,
      classId,
    });
    return res.status(201).json(booking);
  });

  app.get("/api/bookings", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const bookings = await storage.getBookingsByUser(req.user!.id);
    return res.json(bookings);
  });

  return httpServer;
}
