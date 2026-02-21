import { eq } from "drizzle-orm";
import { db } from "./db";
import {
  users, trainers, classes, membershipPlans, products, contactMessages, classBookings,
  type User, type InsertUser,
  type Trainer, type InsertTrainer,
  type GymClass, type InsertClass,
  type MembershipPlan, type InsertMembershipPlan,
  type Product, type InsertProduct,
  type ContactMessage, type InsertContactMessage,
  type ClassBooking, type InsertClassBooking,
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserMembership(userId: number, planId: number): Promise<User | undefined>;

  getTrainers(): Promise<Trainer[]>;
  getTrainer(id: number): Promise<Trainer | undefined>;
  createTrainer(trainer: InsertTrainer): Promise<Trainer>;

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

  createClassBooking(booking: InsertClassBooking): Promise<ClassBooking>;
  getBookingsByUser(userId: number): Promise<ClassBooking[]>;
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

  async createClassBooking(booking: InsertClassBooking): Promise<ClassBooking> {
    const [created] = await db.insert(classBookings).values(booking).returning();
    return created;
  }

  async getBookingsByUser(userId: number): Promise<ClassBooking[]> {
    return db.select().from(classBookings).where(eq(classBookings.userId, userId));
  }
}

export const storage = new DatabaseStorage();
