import { eq, desc, and, lt } from "drizzle-orm";
import { db } from "./db";
import {
  users, trainers, classes, membershipPlans, products, contactMessages, classBookings,
  weightHistory, checkups, membershipSubscriptions, notifications, sessionBookings, trainerFeedback,
  manualPayments, notificationLogs, leads, shopOrders, tempInquiries,
  type User, type InsertUser,
  type Trainer, type InsertTrainer,
  type GymClass, type InsertClass,
  type MembershipPlan, type InsertMembershipPlan,
  type Product, type InsertProduct,
  type ContactMessage, type InsertContactMessage,
  type ClassBooking, type InsertClassBooking,
  type WeightHistory, type InsertWeightHistory,
  type Checkup, type InsertCheckup,
  type MembershipSubscription, type InsertMembershipSubscription,
  type Notification, type InsertNotification,
  type SessionBooking, type InsertSessionBooking,
  type TrainerFeedback, type InsertTrainerFeedback,
  type ManualPayment, type InsertManualPayment,
  type NotificationLog, type InsertNotificationLog,
  type Lead, type InsertLead,
  type ShopOrder, type InsertShopOrder,
  type TempInquiry, type InsertTempInquiry,
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserMembership(userId: number, planId: number): Promise<User | undefined>;
  updateUser(id: number, data: Partial<User>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUsersByAdmissionStatus(status: string): Promise<User[]>;

  getTrainers(): Promise<Trainer[]>;
  getTrainer(id: number): Promise<Trainer | undefined>;
  createTrainer(trainer: InsertTrainer): Promise<Trainer>;
  updateTrainer(id: number, data: Partial<Trainer>): Promise<Trainer | undefined>;
  deleteTrainer(id: number): Promise<void>;

  getClasses(): Promise<GymClass[]>;
  getClassesByDay(day: string): Promise<GymClass[]>;
  createClass(gymClass: InsertClass): Promise<GymClass>;

  getMembershipPlans(): Promise<MembershipPlan[]>;
  getMembershipPlan(id: number): Promise<MembershipPlan | undefined>;
  createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan>;

  getProducts(): Promise<Product[]>;
  getProductsByCategory(category: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;

  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  getAllContactMessages(): Promise<ContactMessage[]>;
  getContactMessage(id: number): Promise<ContactMessage | undefined>;
  updateContactMessageStatus(id: number, status: string): Promise<ContactMessage | undefined>;
  deleteContactMessage(id: number): Promise<void>;

  createClassBooking(booking: InsertClassBooking): Promise<ClassBooking>;
  getBookingsByUser(userId: number): Promise<ClassBooking[]>;

  addWeightRecord(userId: number, weight: string): Promise<WeightHistory>;
  getWeightHistory(userId: number): Promise<WeightHistory[]>;

  createCheckup(checkup: InsertCheckup): Promise<Checkup>;
  getCheckupByUser(userId: number): Promise<Checkup | undefined>;
  updateCheckup(id: number, data: Partial<Checkup>): Promise<Checkup | undefined>;
  getAllCheckups(): Promise<Checkup[]>;

  createSubscription(sub: InsertMembershipSubscription): Promise<MembershipSubscription>;
  getActiveSubscription(userId: number): Promise<MembershipSubscription | undefined>;
  getUserSubscriptions(userId: number): Promise<MembershipSubscription[]>;
  updateSubscription(id: number, data: Partial<MembershipSubscription>): Promise<MembershipSubscription | undefined>;

  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: number): Promise<Notification[]>;
  markNotificationRead(id: number): Promise<void>;

  createSessionBooking(booking: InsertSessionBooking): Promise<SessionBooking>;
  getBookingsByUserId(userId: number): Promise<SessionBooking[]>;
  getBookingsByTrainerId(trainerId: number): Promise<SessionBooking[]>;
  updateSessionBooking(id: number, data: Partial<SessionBooking>): Promise<SessionBooking | undefined>;

  createFeedback(feedback: InsertTrainerFeedback): Promise<TrainerFeedback>;
  getFeedbackByTrainer(trainerId: number): Promise<TrainerFeedback[]>;

  createManualPayment(payment: InsertManualPayment): Promise<ManualPayment>;
  getManualPaymentsByUser(userId: number): Promise<ManualPayment[]>;
  getAllManualPayments(): Promise<ManualPayment[]>;
  getManualPaymentById(id: number): Promise<ManualPayment | undefined>;
  updateManualPayment(id: number, data: Partial<ManualPayment>): Promise<ManualPayment | undefined>;
  getPendingPaymentByUser(userId: number): Promise<ManualPayment | undefined>;

  createNotificationLog(data: InsertNotificationLog): Promise<NotificationLog>;
  getNotificationLogsByUser(userId: number): Promise<NotificationLog[]>;

  createLead(data: InsertLead): Promise<Lead>;
  getAllLeads(): Promise<Lead[]>;
  deleteLead(id: number): Promise<void>;
  updateLeadStatus(id: number, status: string): Promise<Lead | undefined>;

  createShopOrder(data: InsertShopOrder): Promise<ShopOrder>;
  getShopOrdersByUser(userId: number): Promise<ShopOrder[]>;
  getAllShopOrders(): Promise<ShopOrder[]>;
  getShopOrderById(id: number): Promise<ShopOrder | undefined>;
  updateShopOrder(id: number, data: Partial<ShopOrder>): Promise<ShopOrder | undefined>;
  getProduct(id: number): Promise<Product | undefined>;

  createTempInquiry(data: InsertTempInquiry): Promise<TempInquiry>;
  getTempInquiryByEmail(email: string): Promise<TempInquiry | undefined>;
  updateTempInquiry(id: number, data: Partial<TempInquiry>): Promise<TempInquiry | undefined>;
  deleteTempInquiry(id: number): Promise<void>;
  deleteExpiredTempInquiries(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUserMembership(userId: number, planId: number): Promise<User | undefined> {
    const [updated] = await db
      .update(users)
      .set({ membershipPlanId: planId, membershipStatus: "active" })
      .where(eq(users.id, userId))
      .returning();
    return updated;
  }

  async updateUser(id: number, data: Partial<User>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async getUsersByAdmissionStatus(status: string): Promise<User[]> {
    return db.select().from(users).where(eq(users.admissionStatus, status));
  }

  async getTrainers(): Promise<Trainer[]> {
    return db.select().from(trainers);
  }

  async getTrainer(id: number): Promise<Trainer | undefined> {
    const [trainer] = await db.select().from(trainers).where(eq(trainers.id, id));
    return trainer;
  }

  async createTrainer(trainer: InsertTrainer): Promise<Trainer> {
    const [created] = await db.insert(trainers).values(trainer).returning();
    return created;
  }

  async updateTrainer(id: number, data: Partial<Trainer>): Promise<Trainer | undefined> {
    const [updated] = await db.update(trainers).set(data).where(eq(trainers.id, id)).returning();
    return updated;
  }

  async deleteTrainer(id: number): Promise<void> {
    await db.delete(trainers).where(eq(trainers.id, id));
  }

  async getClasses(): Promise<GymClass[]> {
    return db.select().from(classes);
  }

  async getClassesByDay(day: string): Promise<GymClass[]> {
    return db.select().from(classes).where(eq(classes.day, day));
  }

  async createClass(gymClass: InsertClass): Promise<GymClass> {
    const [created] = await db.insert(classes).values(gymClass).returning();
    return created;
  }

  async getMembershipPlans(): Promise<MembershipPlan[]> {
    return db.select().from(membershipPlans);
  }

  async getMembershipPlan(id: number): Promise<MembershipPlan | undefined> {
    const [plan] = await db.select().from(membershipPlans).where(eq(membershipPlans.id, id));
    return plan;
  }

  async createMembershipPlan(plan: InsertMembershipPlan): Promise<MembershipPlan> {
    const [created] = await db.insert(membershipPlans).values(plan).returning();
    return created;
  }

  async getProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getProductsByCategory(category: string): Promise<Product[]> {
    return db.select().from(products).where(eq(products.category, category));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [created] = await db.insert(contactMessages).values(message).returning();
    return created;
  }

  async getAllContactMessages(): Promise<ContactMessage[]> {
    return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  }

  async getContactMessage(id: number): Promise<ContactMessage | undefined> {
    const [msg] = await db.select().from(contactMessages).where(eq(contactMessages.id, id));
    return msg;
  }

  async updateContactMessageStatus(id: number, status: string): Promise<ContactMessage | undefined> {
    const updateData: any = { status };
    if (status === "replied") {
      updateData.replied = true;
    }
    const [updated] = await db.update(contactMessages).set(updateData).where(eq(contactMessages.id, id)).returning();
    return updated;
  }

  async deleteContactMessage(id: number): Promise<void> {
    await db.delete(contactMessages).where(eq(contactMessages.id, id));
  }

  async createClassBooking(booking: InsertClassBooking): Promise<ClassBooking> {
    const [created] = await db.insert(classBookings).values(booking).returning();
    return created;
  }

  async getBookingsByUser(userId: number): Promise<ClassBooking[]> {
    return db.select().from(classBookings).where(eq(classBookings.userId, userId));
  }

  async addWeightRecord(userId: number, weight: string): Promise<WeightHistory> {
    const [created] = await db.insert(weightHistory).values({ userId, weight }).returning();
    return created;
  }

  async getWeightHistory(userId: number): Promise<WeightHistory[]> {
    return db.select().from(weightHistory).where(eq(weightHistory.userId, userId)).orderBy(desc(weightHistory.recordedAt));
  }

  async createCheckup(checkup: InsertCheckup): Promise<Checkup> {
    const [created] = await db.insert(checkups).values(checkup).returning();
    return created;
  }

  async getCheckupByUser(userId: number): Promise<Checkup | undefined> {
    const [checkup] = await db.select().from(checkups).where(eq(checkups.userId, userId));
    return checkup;
  }

  async updateCheckup(id: number, data: Partial<Checkup>): Promise<Checkup | undefined> {
    const [updated] = await db.update(checkups).set(data).where(eq(checkups.id, id)).returning();
    return updated;
  }

  async getAllCheckups(): Promise<Checkup[]> {
    return db.select().from(checkups);
  }

  async createSubscription(sub: InsertMembershipSubscription): Promise<MembershipSubscription> {
    const [created] = await db.insert(membershipSubscriptions).values(sub).returning();
    return created;
  }

  async getActiveSubscription(userId: number): Promise<MembershipSubscription | undefined> {
    const [sub] = await db.select().from(membershipSubscriptions)
      .where(and(eq(membershipSubscriptions.userId, userId), eq(membershipSubscriptions.status, "active")));
    return sub;
  }

  async getUserSubscriptions(userId: number): Promise<MembershipSubscription[]> {
    return db.select().from(membershipSubscriptions).where(eq(membershipSubscriptions.userId, userId));
  }

  async updateSubscription(id: number, data: Partial<MembershipSubscription>): Promise<MembershipSubscription | undefined> {
    const [updated] = await db.update(membershipSubscriptions).set(data).where(eq(membershipSubscriptions.id, id)).returning();
    return updated;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db.insert(notifications).values(notification).returning();
    return created;
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async markNotificationRead(id: number): Promise<void> {
    await db.update(notifications).set({ read: true }).where(eq(notifications.id, id));
  }

  async createSessionBooking(booking: InsertSessionBooking): Promise<SessionBooking> {
    const [created] = await db.insert(sessionBookings).values(booking).returning();
    return created;
  }

  async getBookingsByUserId(userId: number): Promise<SessionBooking[]> {
    return db.select().from(sessionBookings).where(eq(sessionBookings.userId, userId));
  }

  async getBookingsByTrainerId(trainerId: number): Promise<SessionBooking[]> {
    return db.select().from(sessionBookings).where(eq(sessionBookings.trainerId, trainerId));
  }

  async updateSessionBooking(id: number, data: Partial<SessionBooking>): Promise<SessionBooking | undefined> {
    const [updated] = await db.update(sessionBookings).set(data).where(eq(sessionBookings.id, id)).returning();
    return updated;
  }

  async createFeedback(feedback: InsertTrainerFeedback): Promise<TrainerFeedback> {
    const [created] = await db.insert(trainerFeedback).values(feedback).returning();
    return created;
  }

  async getFeedbackByTrainer(trainerId: number): Promise<TrainerFeedback[]> {
    return db.select().from(trainerFeedback).where(eq(trainerFeedback.trainerId, trainerId));
  }

  async createManualPayment(payment: InsertManualPayment): Promise<ManualPayment> {
    const [created] = await db.insert(manualPayments).values(payment).returning();
    return created;
  }

  async getManualPaymentsByUser(userId: number): Promise<ManualPayment[]> {
    return db.select().from(manualPayments).where(eq(manualPayments.userId, userId)).orderBy(desc(manualPayments.createdAt));
  }

  async getAllManualPayments(): Promise<ManualPayment[]> {
    return db.select().from(manualPayments).orderBy(desc(manualPayments.createdAt));
  }

  async getManualPaymentById(id: number): Promise<ManualPayment | undefined> {
    const [payment] = await db.select().from(manualPayments).where(eq(manualPayments.id, id));
    return payment;
  }

  async updateManualPayment(id: number, data: Partial<ManualPayment>): Promise<ManualPayment | undefined> {
    const [updated] = await db.update(manualPayments).set(data).where(eq(manualPayments.id, id)).returning();
    return updated;
  }

  async getPendingPaymentByUser(userId: number): Promise<ManualPayment | undefined> {
    const [payment] = await db.select().from(manualPayments)
      .where(and(eq(manualPayments.userId, userId), eq(manualPayments.status, "pending")));
    return payment;
  }

  async createNotificationLog(data: InsertNotificationLog): Promise<NotificationLog> {
    const [created] = await db.insert(notificationLogs).values(data).returning();
    return created;
  }

  async getNotificationLogsByUser(userId: number): Promise<NotificationLog[]> {
    return db.select().from(notificationLogs).where(eq(notificationLogs.userId, userId)).orderBy(desc(notificationLogs.createdAt));
  }

  async createLead(data: InsertLead): Promise<Lead> {
    const [created] = await db.insert(leads).values(data).returning();
    return created;
  }

  async getAllLeads(): Promise<Lead[]> {
    return db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async deleteLead(id: number): Promise<void> {
    await db.delete(leads).where(eq(leads.id, id));
  }

  async updateLeadStatus(id: number, status: string): Promise<Lead | undefined> {
    const [updated] = await db.update(leads).set({ status }).where(eq(leads.id, id)).returning();
    return updated;
  }

  async createShopOrder(data: InsertShopOrder): Promise<ShopOrder> {
    const [created] = await db.insert(shopOrders).values(data).returning();
    return created;
  }

  async getShopOrdersByUser(userId: number): Promise<ShopOrder[]> {
    return db.select().from(shopOrders).where(eq(shopOrders.userId, userId)).orderBy(desc(shopOrders.createdAt));
  }

  async getAllShopOrders(): Promise<ShopOrder[]> {
    return db.select().from(shopOrders).orderBy(desc(shopOrders.createdAt));
  }

  async getShopOrderById(id: number): Promise<ShopOrder | undefined> {
    const [order] = await db.select().from(shopOrders).where(eq(shopOrders.id, id));
    return order;
  }

  async updateShopOrder(id: number, data: Partial<ShopOrder>): Promise<ShopOrder | undefined> {
    const [updated] = await db.update(shopOrders).set(data).where(eq(shopOrders.id, id)).returning();
    return updated;
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createTempInquiry(data: InsertTempInquiry): Promise<TempInquiry> {
    const [created] = await db.insert(tempInquiries).values(data).returning();
    return created;
  }

  async getTempInquiryByEmail(email: string): Promise<TempInquiry | undefined> {
    const [temp] = await db.select().from(tempInquiries)
      .where(eq(tempInquiries.email, email))
      .orderBy(desc(tempInquiries.createdAt));
    return temp;
  }

  async updateTempInquiry(id: number, data: Partial<TempInquiry>): Promise<TempInquiry | undefined> {
    const [updated] = await db.update(tempInquiries).set(data).where(eq(tempInquiries.id, id)).returning();
    return updated;
  }

  async deleteTempInquiry(id: number): Promise<void> {
    await db.delete(tempInquiries).where(eq(tempInquiries.id, id));
  }

  async deleteExpiredTempInquiries(): Promise<void> {
    await db.delete(tempInquiries).where(and(lt(tempInquiries.otpExpires, new Date()), eq(tempInquiries.verified, false)));
  }
}

export const storage = new DatabaseStorage();
