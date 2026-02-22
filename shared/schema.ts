import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").default("user"),
  membershipPlanId: integer("membership_plan_id"),
  membershipStatus: text("membership_status").default("inactive"),
  age: integer("age"),
  weight: decimal("weight", { precision: 5, scale: 1 }),
  height: decimal("height", { precision: 5, scale: 1 }),
  bmi: decimal("bmi", { precision: 4, scale: 1 }),
  bmiCategory: text("bmi_category"),
  fitnessGoal: text("fitness_goal"),
  emergencyContact: text("emergency_contact"),
  healthHistory: text("health_history"),
  profilePhotoUrl: text("profile_photo_url"),
  phoneNumber: text("phone_number"),
  emailVerified: boolean("email_verified").default(false),
  otpCode: text("otp_code"),
  otpExpires: timestamp("otp_expires"),
  otpAttempts: integer("otp_attempts").default(0),
  otpResendCount: integer("otp_resend_count").default(0),
  otpLastResendAt: timestamp("otp_last_resend_at"),
  admissionStatus: text("admission_status").default("incomplete"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trainers = pgTable("trainers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  specialty: text("specialty").notNull(),
  bio: text("bio").notNull(),
  image: text("image").notNull(),
  experience: text("experience"),
  availability: text("availability"),
});

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  day: text("day").notNull(),
  time: text("time").notNull(),
  trainerId: integer("trainer_id"),
  capacity: integer("capacity").default(20),
  enrolled: integer("enrolled").default(0),
});

export const membershipPlans = pgTable("membership_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  features: text("features").array().notNull(),
  popular: boolean("popular").default(false),
  duration: integer("duration").notNull(),
  accessLevel: text("access_level"),
  trainerSupport: boolean("trainer_support").default(false),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  rating: decimal("rating", { precision: 2, scale: 1 }).default("4.5"),
  image: text("image").notNull(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").default("new"),
  replied: boolean("replied").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const classBookings = pgTable("class_bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  classId: integer("class_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const weightHistory = pgTable("weight_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  weight: decimal("weight", { precision: 5, scale: 1 }).notNull(),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const checkups = pgTable("checkups", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  bloodPressure: text("blood_pressure"),
  heartRate: integer("heart_rate"),
  bodyFat: decimal("body_fat", { precision: 4, scale: 1 }),
  medicalFormCompleted: boolean("medical_form_completed").default(false),
  medicalNotes: text("medical_notes"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const membershipSubscriptions = pgTable("membership_subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  planId: integer("plan_id").notNull(),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").default("active"),
  paymentId: text("payment_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessionBookings = pgTable("session_bookings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  trainerId: integer("trainer_id").notNull(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const trainerFeedback = pgTable("trainer_feedback", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  trainerId: integer("trainer_id").notNull(),
  sessionBookingId: integer("session_booking_id"),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationLogs = pgTable("notification_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull(),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, membershipStatus: true, bmi: true, bmiCategory: true, admissionStatus: true, role: true, profilePhotoUrl: true, emailVerified: true, otpCode: true, otpExpires: true, otpAttempts: true, otpResendCount: true, otpLastResendAt: true });
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(6) });
export const insertTrainerSchema = createInsertSchema(trainers).omit({ id: true });
export const insertClassSchema = createInsertSchema(classes).omit({ id: true });
export const insertMembershipPlanSchema = createInsertSchema(membershipPlans).omit({ id: true });
export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({ id: true, createdAt: true, status: true, replied: true });
export const insertClassBookingSchema = createInsertSchema(classBookings).omit({ id: true, createdAt: true });
export const insertWeightHistorySchema = createInsertSchema(weightHistory).omit({ id: true, recordedAt: true });
export const insertCheckupSchema = createInsertSchema(checkups).omit({ id: true, createdAt: true });
export const insertMembershipSubscriptionSchema = createInsertSchema(membershipSubscriptions).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertSessionBookingSchema = createInsertSchema(sessionBookings).omit({ id: true, createdAt: true });
export const insertTrainerFeedbackSchema = createInsertSchema(trainerFeedback).omit({ id: true, createdAt: true });

export const manualPayments = pgTable("manual_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  planId: integer("plan_id").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  method: text("method").notNull(),
  transactionId: text("transaction_id").notNull(),
  screenshotUrl: text("screenshot_url").notNull(),
  status: text("status").default("pending"),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertManualPaymentSchema = createInsertSchema(manualPayments).omit({ id: true, createdAt: true, status: true, adminNote: true });
export const insertNotificationLogSchema = createInsertSchema(notificationLogs).omit({ id: true, createdAt: true });

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  age: integer("age").notNull(),
  weight: decimal("weight", { precision: 5, scale: 1 }).notNull(),
  goal: text("goal").notNull(),
  service: text("service").notNull(),
  preferredTime: text("preferred_time").notNull(),
  status: text("status").default("new"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, status: true });

export const shopOrders = pgTable("shop_orders", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  products: text("products").notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  paymentMethod: text("payment_method").notNull(),
  transactionId: text("transaction_id").notNull(),
  screenshotUrl: text("screenshot_url").notNull(),
  status: text("status").default("pending"),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertShopOrderSchema = createInsertSchema(shopOrders).omit({ id: true, createdAt: true, status: true, adminNote: true });

export const tempInquiries = pgTable("temp_inquiries", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  age: integer("age"),
  weight: decimal("weight", { precision: 5, scale: 1 }),
  goal: text("goal").notNull(),
  service: text("service").notNull(),
  preferredTime: text("preferred_time").notNull(),
  otpCode: text("otp_code").notNull(),
  otpExpires: timestamp("otp_expires").notNull(),
  otpAttempts: integer("otp_attempts").default(0),
  resendCount: integer("resend_count").default(0),
  lastResendAt: timestamp("last_resend_at"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTempInquirySchema = createInsertSchema(tempInquiries).omit({ id: true, createdAt: true, verified: true, otpAttempts: true, resendCount: true, lastResendAt: true });
export const inquiryFormSchema = insertTempInquirySchema.omit({ otpCode: true, otpExpires: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Trainer = typeof trainers.$inferSelect;
export type InsertTrainer = z.infer<typeof insertTrainerSchema>;
export type GymClass = typeof classes.$inferSelect;
export type InsertClass = z.infer<typeof insertClassSchema>;
export type MembershipPlan = typeof membershipPlans.$inferSelect;
export type InsertMembershipPlan = z.infer<typeof insertMembershipPlanSchema>;
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ClassBooking = typeof classBookings.$inferSelect;
export type InsertClassBooking = z.infer<typeof insertClassBookingSchema>;
export type WeightHistory = typeof weightHistory.$inferSelect;
export type InsertWeightHistory = z.infer<typeof insertWeightHistorySchema>;
export type Checkup = typeof checkups.$inferSelect;
export type InsertCheckup = z.infer<typeof insertCheckupSchema>;
export type MembershipSubscription = typeof membershipSubscriptions.$inferSelect;
export type InsertMembershipSubscription = z.infer<typeof insertMembershipSubscriptionSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type SessionBooking = typeof sessionBookings.$inferSelect;
export type InsertSessionBooking = z.infer<typeof insertSessionBookingSchema>;
export type TrainerFeedback = typeof trainerFeedback.$inferSelect;
export type InsertTrainerFeedback = z.infer<typeof insertTrainerFeedbackSchema>;
export type ManualPayment = typeof manualPayments.$inferSelect;
export type InsertManualPayment = z.infer<typeof insertManualPaymentSchema>;
export type NotificationLog = typeof notificationLogs.$inferSelect;
export type InsertNotificationLog = z.infer<typeof insertNotificationLogSchema>;
export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type ShopOrder = typeof shopOrders.$inferSelect;
export type InsertShopOrder = z.infer<typeof insertShopOrderSchema>;
export type TempInquiry = typeof tempInquiries.$inferSelect;
export type InsertTempInquiry = z.infer<typeof insertTempInquirySchema>;

export * from "./models/chat";
