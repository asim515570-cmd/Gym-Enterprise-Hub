import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { storage } from "./storage";
import { setupAuth, hashPassword } from "./auth";
import { insertUserSchema, loginSchema, insertContactMessageSchema, insertLeadSchema, inquiryFormSchema } from "@shared/schema";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { sendPaymentSubmittedEmail, sendPaymentApprovedEmail, sendPaymentRejectedEmail, sendNewMessageNotification, sendNewLeadNotification, sendOtpEmail, sendVerifiedInquiryNotification, verifyConnection } from "./emailService";

const emailRateLimit = new Map<number, number[]>();
function checkEmailRateLimit(userId: number): boolean {
  const now = Date.now();
  const oneHourAgo = now - 60 * 60 * 1000;
  const timestamps = (emailRateLimit.get(userId) || []).filter(t => t > oneHourAgo);
  emailRateLimit.set(userId, timestamps);
  if (timestamps.length >= 10) return false;
  timestamps.push(now);
  return true;
}

function requireAdmin(req: Request, res: Response, next: Function) {
  if (!req.isAuthenticated()) return res.status(401).json({ error: "Not authenticated" });
  if ((req.user as any).role !== "admin") return res.status(403).json({ error: "Admin access required" });
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);
  registerChatRoutes(app);
  registerObjectStorageRoutes(app);

  verifyConnection();

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const body = { ...req.body };
      if (body.age != null) body.age = Number(body.age);
      if (body.weight != null) body.weight = String(body.weight);
      if (body.height != null) body.height = String(body.height);
      const parsed = insertUserSchema.safeParse(body);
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
    } catch (err: any) {
      console.error("Registration error:", err);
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

    try {
      const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL;
      if (adminEmail) {
        sendNewMessageNotification(adminEmail, {
          name: parsed.data.name,
          email: parsed.data.email,
          message: parsed.data.message,
        }).catch(err => console.error("[Email] Background send error:", err));
      }
    } catch (err) {
      console.error("[Email] Failed to send new message notification:", err);
    }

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

  // ===== NEW ROUTES =====

  // User Profile
  app.put("/api/user/profile", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { weight, height, fitnessGoal, emergencyContact, healthHistory, phoneNumber } = req.body;
      const updateData: any = {};

      if (weight) updateData.weight = String(weight);
      if (height) updateData.height = String(height);
      if (fitnessGoal) updateData.fitnessGoal = fitnessGoal;
      if (emergencyContact) updateData.emergencyContact = emergencyContact;
      if (healthHistory) updateData.healthHistory = healthHistory;
      if (phoneNumber !== undefined) {
        if (phoneNumber && !/^\+?[0-9\s\-()]{7,20}$/.test(phoneNumber)) {
          return res.status(400).json({ message: "Invalid phone number format" });
        }
        updateData.phoneNumber = phoneNumber || null;
      }

      if (weight && height) {
        const w = parseFloat(weight);
        const h = parseFloat(height) / 100;
        const bmi = (w / (h * h)).toFixed(1);
        updateData.bmi = bmi;
        const bmiVal = parseFloat(bmi);
        if (bmiVal < 18.5) updateData.bmiCategory = "Underweight";
        else if (bmiVal < 25) updateData.bmiCategory = "Normal";
        else if (bmiVal < 30) updateData.bmiCategory = "Overweight";
        else updateData.bmiCategory = "Obese";
      }

      const updated = await storage.updateUser(req.user!.id, updateData);
      if (!updated) return res.status(500).json({ message: "Failed to update profile" });

      if (weight) {
        await storage.addWeightRecord(req.user!.id, weight);
      }

      const { password, ...safeUser } = updated;
      return res.json(safeUser);
    } catch (err: any) {
      console.error("Profile update error:", err);
      return res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/user/weight-history", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const history = await storage.getWeightHistory(req.user!.id);
    return res.json(history);
  });

  // Checkups / Admission
  app.post("/api/checkups", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const checkup = await storage.createCheckup({ ...req.body, userId: req.user!.id });
      await storage.updateUser(req.user!.id, { admissionStatus: "pending" });
      return res.status(201).json(checkup);
    } catch (err: any) {
      console.error("Checkup creation error:", err);
      return res.status(500).json({ message: "Failed to create checkup" });
    }
  });

  app.get("/api/checkups/mine", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const checkup = await storage.getCheckupByUser(req.user!.id);
    return res.json(checkup || null);
  });

  app.get("/api/admin/checkups", requireAdmin, async (_req, res) => {
    const checkups = await storage.getAllCheckups();
    return res.json(checkups);
  });

  app.put("/api/admin/checkups/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, userId } = req.body;
      const updated = await storage.updateCheckup(id, { status });
      if (!updated) return res.status(404).json({ message: "Checkup not found" });

      if (userId && (status === "approved" || status === "rejected")) {
        await storage.updateUser(userId, { admissionStatus: status });
      }

      return res.json(updated);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to update checkup" });
    }
  });

  // Membership Subscriptions
  app.post("/api/subscriptions", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { planId, paymentId } = req.body;
      if (!planId) return res.status(400).json({ message: "Plan ID required" });

      const plan = await storage.getMembershipPlan(planId);
      if (!plan) return res.status(404).json({ message: "Plan not found" });

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + plan.duration);

      const sub = await storage.createSubscription({
        userId: req.user!.id,
        planId,
        startDate,
        endDate,
        status: "active",
        paymentId: paymentId || null,
      });

      await storage.updateUserMembership(req.user!.id, planId);

      return res.status(201).json(sub);
    } catch (err: any) {
      console.error("Subscription creation error:", err);
      return res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  app.get("/api/subscriptions/active", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const sub = await storage.getActiveSubscription(req.user!.id);
    return res.json(sub || null);
  });

  app.get("/api/subscriptions/history", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const subs = await storage.getUserSubscriptions(req.user!.id);
    return res.json(subs);
  });

  // Notifications
  app.get("/api/notifications", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const notifs = await storage.getUserNotifications(req.user!.id);
    return res.json(notifs);
  });

  app.put("/api/notifications/:id/read", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    await storage.markNotificationRead(parseInt(req.params.id));
    return res.json({ message: "Notification marked as read" });
  });

  // Session Bookings
  app.post("/api/session-bookings", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const booking = await storage.createSessionBooking({ ...req.body, userId: req.user!.id });
      return res.status(201).json(booking);
    } catch (err: any) {
      console.error("Session booking error:", err);
      return res.status(500).json({ message: "Failed to create session booking" });
    }
  });

  app.get("/api/session-bookings", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const bookings = await storage.getBookingsByUserId(req.user!.id);
    return res.json(bookings);
  });

  app.put("/api/session-bookings/:id", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const updated = await storage.updateSessionBooking(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "Booking not found" });
      return res.json(updated);
    } catch (err: any) {
      console.error("Session booking error:", err);
      return res.status(500).json({ message: "Failed to update session booking" });
    }
  });

  // Trainer Feedback
  app.post("/api/feedback", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const feedback = await storage.createFeedback({ ...req.body, userId: req.user!.id });
      return res.status(201).json(feedback);
    } catch (err: any) {
      console.error("Feedback error:", err);
      return res.status(500).json({ message: "Failed to submit feedback" });
    }
  });

  app.get("/api/trainers/:id/feedback", async (req, res) => {
    const feedback = await storage.getFeedbackByTrainer(parseInt(req.params.id));
    return res.json(feedback);
  });

  // Admin routes
  app.get("/api/admin/users", requireAdmin, async (_req, res) => {
    const users = await storage.getAllUsers();
    const safeUsers = users.map(({ password, ...rest }) => rest);
    return res.json(safeUsers);
  });

  app.put("/api/admin/users/:id", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateUser(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "User not found" });
      const { password, ...safeUser } = updated;
      return res.json(safeUser);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to update user" });
    }
  });

  app.get("/api/admin/stats", requireAdmin, async (_req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const pendingUsers = await storage.getUsersByAdmissionStatus("pending");
      let activeMembers = 0;
      for (const user of allUsers) {
        const sub = await storage.getActiveSubscription(user.id);
        if (sub) activeMembers++;
      }
      return res.json({
        totalUsers: allUsers.length,
        activeMemberships: activeMembers,
        pendingAdmissions: pendingUsers.length,
      });
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to get stats" });
    }
  });

  app.post("/api/admin/trainers", requireAdmin, async (req, res) => {
    try {
      const trainer = await storage.createTrainer(req.body);
      return res.status(201).json(trainer);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to create trainer" });
    }
  });

  app.put("/api/admin/trainers/:id", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateTrainer(parseInt(req.params.id), req.body);
      if (!updated) return res.status(404).json({ message: "Trainer not found" });
      return res.json(updated);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to update trainer" });
    }
  });

  app.delete("/api/admin/trainers/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteTrainer(parseInt(req.params.id));
      return res.json({ message: "Trainer deleted" });
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to delete trainer" });
    }
  });

  // Admin Contact Messages
  app.get("/api/admin/messages", requireAdmin, async (_req, res) => {
    try {
      const messages = await storage.getAllContactMessages();
      return res.json(messages);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to get messages" });
    }
  });

  app.get("/api/admin/messages/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const msg = await storage.getContactMessage(id);
      if (!msg) return res.status(404).json({ message: "Message not found" });

      if (msg.status === "new") {
        const updated = await storage.updateContactMessageStatus(id, "read");
        return res.json(updated);
      }

      return res.json(msg);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to get message" });
    }
  });

  app.put("/api/admin/messages/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;

      if (!status || !["new", "read", "replied"].includes(status)) {
        return res.status(400).json({ message: "Status must be one of: new, read, replied" });
      }

      const updated = await storage.updateContactMessageStatus(id, status);
      if (!updated) return res.status(404).json({ message: "Message not found" });

      return res.json(updated);
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to update message status" });
    }
  });

  app.delete("/api/admin/messages/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteContactMessage(parseInt(req.params.id));
      return res.json({ message: "Message deleted" });
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to delete message" });
    }
  });

  app.post("/api/admin/notifications/broadcast", requireAdmin, async (req, res) => {
    try {
      const { title, message } = req.body;
      if (!title || !message) return res.status(400).json({ message: "Title and message required" });

      const allUsers = await storage.getAllUsers();
      const created = [];
      for (const user of allUsers) {
        const notif = await storage.createNotification({ userId: user.id, title, message, read: false });
        created.push(notif);
      }
      return res.status(201).json({ message: "Broadcast sent", count: created.length });
    } catch (err: any) {
      console.error("Admin error:", err);
      return res.status(500).json({ message: "Failed to broadcast notification" });
    }
  });

  // Manual Payments
  app.post("/api/manual-payments", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { planId, method, transactionId, screenshotUrl } = req.body;
      if (!planId || !method || !transactionId || !screenshotUrl) {
        return res.status(400).json({ message: "All fields are required: planId, method, transactionId, screenshotUrl" });
      }

      const validMethods = ["EasyPaisa", "JazzCash", "SadaPay"];
      if (!validMethods.includes(method)) {
        return res.status(400).json({ message: "Invalid payment method. Must be EasyPaisa, JazzCash, or SadaPay" });
      }

      if (!screenshotUrl.startsWith("/objects/")) {
        return res.status(400).json({ message: "Invalid screenshot URL" });
      }

      const plan = await storage.getMembershipPlan(Number(planId));
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }

      const existing = await storage.getPendingPaymentByUser(req.user!.id);
      if (existing) {
        return res.status(400).json({ message: "You already have a pending payment under review" });
      }

      const payment = await storage.createManualPayment({
        userId: req.user!.id,
        planId: plan.id,
        amount: plan.price,
        method,
        transactionId: transactionId.trim(),
        screenshotUrl,
      });

      if (checkEmailRateLimit(req.user!.id)) {
        const adminUsers = await storage.getAllUsers();
        const admin = adminUsers.find(u => u.role === "admin");
        const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL || admin?.email || "";
        if (adminEmail) {
          sendPaymentSubmittedEmail(adminEmail, {
            userName: req.user!.name,
            planName: plan.name,
            amount: plan.price,
            method,
            transactionId: transactionId.trim(),
            screenshotUrl,
            userId: req.user!.id,
          }).catch(err => console.error("[Email] Background send error:", err));
        }
      }

      return res.status(201).json(payment);
    } catch (err: any) {
      console.error("Manual payment error:", err);
      return res.status(500).json({ message: "Failed to submit payment" });
    }
  });

  app.get("/api/manual-payments/mine", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const payments = await storage.getManualPaymentsByUser(req.user!.id);
    return res.json(payments);
  });

  app.get("/api/admin/manual-payments", requireAdmin, async (_req, res) => {
    try {
      const payments = await storage.getAllManualPayments();
      const allUsers = await storage.getAllUsers();
      const plans = await storage.getMembershipPlans();
      const usersMap = new Map(allUsers.map(u => [u.id, u]));
      const plansMap = new Map(plans.map(p => [p.id, p]));

      const enriched = payments.map(p => ({
        ...p,
        userName: usersMap.get(p.userId)?.name || `User #${p.userId}`,
        userEmail: usersMap.get(p.userId)?.email || "",
        planName: plansMap.get(p.planId)?.name || `Plan #${p.planId}`,
      }));

      return res.json(enriched);
    } catch (err: any) {
      console.error("Admin manual payments error:", err);
      return res.status(500).json({ message: "Failed to get manual payments" });
    }
  });

  app.put("/api/admin/manual-payments/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, adminNote } = req.body;

      if (!status || !["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
      }

      const payment = await storage.getManualPaymentById(id);
      if (!payment) return res.status(404).json({ message: "Payment not found" });

      if (status === "approved") {
        const plan = await storage.getMembershipPlan(payment.planId);
        if (!plan) return res.status(404).json({ message: "Plan not found" });

        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + plan.duration);

        await storage.createSubscription({
          userId: payment.userId,
          planId: payment.planId,
          startDate,
          endDate,
          status: "active",
          paymentId: payment.transactionId,
        });

        await storage.updateUserMembership(payment.userId, payment.planId);

        await storage.createNotification({
          userId: payment.userId,
          title: "Payment Approved",
          message: `Your payment for ${plan.name} plan has been approved. Your membership is now active!`,
          read: false,
        });

        const updated = await storage.updateManualPayment(id, { status: "approved" });

        const user = await storage.getUser(payment.userId);
        if (user && checkEmailRateLimit(payment.userId)) {
          sendPaymentApprovedEmail(user.email, {
            userName: user.name,
            planName: plan.name,
            startDate,
            endDate,
            userId: user.id,
          }).catch(err => console.error("[Email] Background send error:", err));
        }

        return res.json(updated);
      } else {
        const updated = await storage.updateManualPayment(id, { status: "rejected", adminNote: adminNote || null });

        await storage.createNotification({
          userId: payment.userId,
          title: "Payment Rejected",
          message: adminNote ? `Your payment was rejected: ${adminNote}` : "Your payment was rejected. Please contact support.",
          read: false,
        });

        const user = await storage.getUser(payment.userId);
        if (user && checkEmailRateLimit(payment.userId)) {
          sendPaymentRejectedEmail(user.email, {
            userName: user.name,
            reason: adminNote || "Payment could not be verified. Please contact support.",
            userId: user.id,
          }).catch(err => console.error("[Email] Background send error:", err));
        }

        return res.json(updated);
      }
    } catch (err: any) {
      console.error("Admin manual payment update error:", err);
      return res.status(500).json({ message: "Failed to update payment" });
    }
  });

  // reCAPTCHA site key
  app.get("/api/recaptcha-site-key", (_req, res) => {
    res.json({ siteKey: process.env.RECAPTCHA_SITE_KEY || "" });
  });

  // Inquiry rate limiting
  const inquiryRateLimit = new Map<string, number[]>();
  function checkInquiryRateLimit(ip: string): boolean {
    const now = Date.now();
    const oneHourAgo = now - 60 * 60 * 1000;
    const timestamps = (inquiryRateLimit.get(ip) || []).filter(t => t > oneHourAgo);
    inquiryRateLimit.set(ip, timestamps);
    if (timestamps.length >= 10) return false;
    timestamps.push(now);
    return true;
  }

  // Secure Inquiry with OTP
  app.post("/api/inquiry", async (req, res) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      if (!checkInquiryRateLimit(ip)) {
        return res.status(429).json({ message: "Too many requests. Please try again later." });
      }

      const { recaptchaToken, ...formData } = req.body;
      if (!recaptchaToken) {
        return res.status(400).json({ message: "Verification failed. Please complete the reCAPTCHA." });
      }

      const recaptchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `secret=${process.env.RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`,
      });
      const recaptchaData = await recaptchaRes.json();
      if (!recaptchaData.success) {
        return res.status(400).json({ message: "Verification failed. Please try again." });
      }

      if (formData.age != null) formData.age = Number(formData.age);
      if (formData.weight != null) formData.weight = String(formData.weight);
      const parsed = inquiryFormSchema.safeParse(formData);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0].message });
      }

      if (!/^\+?[0-9\s\-()]{7,20}$/.test(parsed.data.phone)) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }

      const existing = await storage.getTempInquiryByEmail(parsed.data.email);
      if (existing && existing.verified) {
        return res.status(400).json({ message: "This email has already been verified. Thank you!" });
      }
      if (existing) {
        await storage.deleteTempInquiry(existing.id);
      }

      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

      await storage.createTempInquiry({
        ...parsed.data,
        otpCode,
        otpExpires,
      });

      try {
        await sendOtpEmail(parsed.data.email, { name: parsed.data.name, otpCode });
      } catch (emailErr) {
        console.error("[Inquiry] Failed to send OTP email:", emailErr);
        return res.status(500).json({ message: "Failed to send verification email. Please try again." });
      }

      return res.status(200).json({ message: "Verification code sent to your email.", email: parsed.data.email });
    } catch (err: any) {
      console.error("Inquiry submission error:", err);
      return res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  app.post("/api/inquiry/verify-otp", async (req, res) => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        return res.status(400).json({ message: "Email and verification code are required." });
      }

      const temp = await storage.getTempInquiryByEmail(email);
      if (!temp) {
        return res.status(404).json({ message: "No pending inquiry found. Please submit the form again." });
      }

      if (temp.verified) {
        return res.status(400).json({ message: "This inquiry has already been verified." });
      }

      if ((temp.otpAttempts || 0) >= 5) {
        return res.status(429).json({ message: "Too many attempts. Please submit a new inquiry." });
      }

      if (new Date() > new Date(temp.otpExpires)) {
        return res.status(400).json({ message: "Verification code has expired. Please request a new one." });
      }

      if (temp.otpCode !== otp) {
        await storage.updateTempInquiry(temp.id, { otpAttempts: (temp.otpAttempts || 0) + 1 });
        const remaining = 5 - ((temp.otpAttempts || 0) + 1);
        return res.status(400).json({ message: `Invalid verification code. ${remaining} attempt(s) remaining.` });
      }

      const lead = await storage.createLead({
        name: temp.name,
        phone: temp.phone,
        email: temp.email,
        age: temp.age || 0,
        weight: temp.weight || "0",
        goal: temp.goal,
        service: temp.service,
        preferredTime: temp.preferredTime,
      });

      await storage.deleteTempInquiry(temp.id);

      try {
        const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL;
        if (adminEmail) {
          await sendVerifiedInquiryNotification(adminEmail, {
            name: temp.name,
            email: temp.email,
            phone: temp.phone,
            age: temp.age || undefined,
            weight: temp.weight || undefined,
            goal: temp.goal,
            service: temp.service,
            preferredTime: temp.preferredTime,
          });
        }
      } catch (emailErr: any) {
        console.error("[Inquiry] Admin notification error:", emailErr.message);
      }

      return res.status(200).json({ message: "Your inquiry has been verified and submitted successfully!", lead });
    } catch (err: any) {
      console.error("OTP verification error:", err);
      return res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  app.post("/api/inquiry/resend-otp", async (req, res) => {
    try {
      const { email } = req.body;
      if (!email) {
        return res.status(400).json({ message: "Email is required." });
      }

      const temp = await storage.getTempInquiryByEmail(email);
      if (!temp) {
        return res.status(404).json({ message: "No pending inquiry found. Please submit the form again." });
      }

      if (temp.verified) {
        return res.status(400).json({ message: "This inquiry has already been verified." });
      }

      if ((temp.resendCount || 0) >= 3) {
        return res.status(429).json({ message: "Maximum resend limit reached. Please submit a new inquiry." });
      }

      if (temp.lastResendAt) {
        const cooldown = 60 * 1000;
        const timeSince = Date.now() - new Date(temp.lastResendAt).getTime();
        if (timeSince < cooldown) {
          const waitSeconds = Math.ceil((cooldown - timeSince) / 1000);
          return res.status(429).json({ message: `Please wait ${waitSeconds} seconds before requesting a new code.` });
        }
      }

      const otpCode = String(Math.floor(100000 + Math.random() * 900000));
      const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

      await storage.updateTempInquiry(temp.id, {
        otpCode,
        otpExpires,
        otpAttempts: 0,
        resendCount: (temp.resendCount || 0) + 1,
        lastResendAt: new Date(),
      });

      try {
        await sendOtpEmail(email, { name: temp.name, otpCode });
      } catch (emailErr) {
        console.error("[Inquiry] Failed to resend OTP:", emailErr);
        return res.status(500).json({ message: "Failed to resend verification email. Please try again." });
      }

      return res.status(200).json({ message: "A new verification code has been sent to your email." });
    } catch (err: any) {
      console.error("Resend OTP error:", err);
      return res.status(500).json({ message: "Something went wrong. Please try again." });
    }
  });

  // Leads
  app.post("/api/leads", async (req, res) => {
    try {
      const parsed = insertLeadSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0].message });
      }

      if (!/^\+?[0-9\s\-()]{7,20}$/.test(parsed.data.phone)) {
        return res.status(400).json({ message: "Invalid phone number format" });
      }

      const lead = await storage.createLead(parsed.data);

      try {
        const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_EMAIL;
        if (adminEmail) {
          await sendNewLeadNotification(adminEmail, {
            name: parsed.data.name,
            email: parsed.data.email,
            phone: parsed.data.phone,
            age: parsed.data.age ?? undefined,
            weight: parsed.data.weight ?? undefined,
            goal: parsed.data.goal,
            service: parsed.data.service,
            preferredTime: parsed.data.preferredTime,
          });
        }
      } catch (emailErr: any) {
        console.error("Lead email notification error:", emailErr.message);
      }

      return res.status(201).json(lead);
    } catch (err: any) {
      console.error("Lead creation error:", err);
      return res.status(500).json({ message: "Failed to create lead" });
    }
  });

  app.get("/api/admin/leads", requireAdmin, async (_req, res) => {
    try {
      const allLeads = await storage.getAllLeads();
      return res.json(allLeads);
    } catch (err: any) {
      console.error("Admin leads error:", err);
      return res.status(500).json({ message: "Failed to get leads" });
    }
  });

  app.delete("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteLead(parseInt(req.params.id));
      return res.json({ message: "Lead deleted" });
    } catch (err: any) {
      console.error("Admin lead delete error:", err);
      return res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  app.put("/api/admin/leads/:id", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      const validStatuses = ["new", "contacted", "converted", "closed"];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: "Status must be one of: new, contacted, converted, closed" });
      }

      const updated = await storage.updateLeadStatus(parseInt(req.params.id), status);
      if (!updated) return res.status(404).json({ message: "Lead not found" });
      return res.json(updated);
    } catch (err: any) {
      console.error("Admin lead update error:", err);
      return res.status(500).json({ message: "Failed to update lead" });
    }
  });

  // Shop Orders
  app.post("/api/shop-orders", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    try {
      const { products: orderProducts, totalAmount, paymentMethod, transactionId, screenshotUrl } = req.body;

      if (!orderProducts || !totalAmount || !paymentMethod || !transactionId || !screenshotUrl) {
        return res.status(400).json({ message: "All fields are required" });
      }

      const validMethods = ["EasyPaisa", "JazzCash", "SadaPay"];
      if (!validMethods.includes(paymentMethod)) {
        return res.status(400).json({ message: "Invalid payment method" });
      }

      if (!screenshotUrl.startsWith("/objects/")) {
        return res.status(400).json({ message: "Invalid screenshot URL" });
      }

      let parsedProducts;
      try {
        parsedProducts = typeof orderProducts === "string" ? JSON.parse(orderProducts) : orderProducts;
        if (!Array.isArray(parsedProducts) || parsedProducts.length === 0) {
          return res.status(400).json({ message: "Products list cannot be empty" });
        }
      } catch {
        return res.status(400).json({ message: "Invalid products data" });
      }

      const order = await storage.createShopOrder({
        userId: req.user!.id,
        products: JSON.stringify(parsedProducts),
        totalAmount: String(totalAmount),
        paymentMethod,
        transactionId: transactionId.trim(),
        screenshotUrl,
      });

      return res.status(201).json(order);
    } catch (err: any) {
      console.error("Shop order error:", err);
      return res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get("/api/shop-orders/mine", async (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const orders = await storage.getShopOrdersByUser(req.user!.id);
    return res.json(orders);
  });

  app.get("/api/admin/shop-orders", requireAdmin, async (_req, res) => {
    try {
      const orders = await storage.getAllShopOrders();
      const allUsers = await storage.getAllUsers();
      const usersMap = new Map(allUsers.map(u => [u.id, u]));

      const enriched = orders.map(o => ({
        ...o,
        userName: usersMap.get(o.userId)?.name || `User #${o.userId}`,
        userEmail: usersMap.get(o.userId)?.email || "",
      }));

      return res.json(enriched);
    } catch (err: any) {
      console.error("Admin shop orders error:", err);
      return res.status(500).json({ message: "Failed to get shop orders" });
    }
  });

  app.put("/api/admin/shop-orders/:id", requireAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status, adminNote } = req.body;

      if (!status || !["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Status must be 'approved' or 'rejected'" });
      }

      const order = await storage.getShopOrderById(id);
      if (!order) return res.status(404).json({ message: "Order not found" });

      const updated = await storage.updateShopOrder(id, { status, adminNote: adminNote || null });

      const statusMsg = status === "approved"
        ? "Your shop order has been approved and is being processed!"
        : adminNote ? `Your shop order was rejected: ${adminNote}` : "Your shop order was rejected.";

      await storage.createNotification({
        userId: order.userId,
        title: status === "approved" ? "Order Approved" : "Order Rejected",
        message: statusMsg,
        read: false,
      });

      return res.json(updated);
    } catch (err: any) {
      console.error("Admin shop order update error:", err);
      return res.status(500).json({ message: "Failed to update order" });
    }
  });

  setInterval(async () => {
    try {
      await storage.deleteExpiredTempInquiries();
    } catch (err) {
      console.error("[Cleanup] Failed to delete expired temp inquiries:", err);
    }
  }, 15 * 60 * 1000);

  return httpServer;
}
