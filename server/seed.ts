import { db } from "./db";
import { trainers, classes, membershipPlans, products, users } from "@shared/schema";
import { hashPassword } from "./auth";
import { eq } from "drizzle-orm";

export async function seedDatabase() {
  const existingAdmin = await db.select().from(users).where(eq(users.email, "admin@elitepowergym.com"));
  if (existingAdmin.length === 0) {
    const hashedPassword = await hashPassword("admin123");
    await db.insert(users).values({
      name: "Admin User",
      email: "admin@elitepowergym.com",
      password: hashedPassword,
      role: "admin",
      admissionStatus: "approved",
    });
    console.log("Admin user seeded: admin@elitepowergym.com / admin123");
  }

  // Update existing records to new branding
  await db.update(products).set({ name: "Elite Power Whey Isolate" }).where(eq(products.name, "IronForge Whey Isolate"));
  await db.update(products).set({ name: "Elite Power Performance Tee" }).where(eq(products.name, "Forge Performance Tee"));
  await db.update(membershipPlans).set({ name: "Starter", duration: 30 }).where(eq(membershipPlans.name, "Iron Starter"));
  await db.update(membershipPlans).set({ name: "Elite", duration: 30 }).where(eq(membershipPlans.name, "Forged Elite"));
  await db.update(membershipPlans).set({ name: "VIP", duration: 30 }).where(eq(membershipPlans.name, "Titanium VIP"));
  // Also update features text referencing old name
  const vipPlan = await db.select().from(membershipPlans).where(eq(membershipPlans.name, "VIP"));
  if (vipPlan.length > 0 && vipPlan[0].features.includes("Everything in Forged Elite")) {
    const updatedFeatures = vipPlan[0].features.map((f: string) => f.replace("Forged Elite", "Elite"));
    await db.update(membershipPlans).set({ features: updatedFeatures }).where(eq(membershipPlans.id, vipPlan[0].id));
  }

  const existingTrainers = await db.select().from(trainers);
  if (existingTrainers.length > 0) return;

  await db.insert(trainers).values([
    {
      name: "Alex 'The Hammer' Sterling",
      role: "Head Strength Coach",
      specialty: "Powerlifting & Hypertrophy",
      bio: "Former competitive bodybuilder with 15 years of experience in sculpting elite physiques.",
      image: "/images/trainer_1.jpg",
    },
    {
      name: "Sarah Jenkins",
      role: "HIIT & Cardio Specialist",
      specialty: "Endurance & Fat Loss",
      bio: "Certified CrossFit coach helping you push past your limits and discover your true potential.",
      image: "/images/trainer_2.jpg",
    },
    {
      name: "Marcus Thorne",
      role: "Performance Coach",
      specialty: "Athletic Conditioning",
      bio: "Specializes in sports-specific training to improve speed, agility, and explosive power.",
      image: "/images/trainer_3.jpg",
    },
  ]);

  await db.insert(membershipPlans).values([
    {
      name: "Starter",
      price: "29.00",
      features: ["Access to Gym Floor", "Locker Room Access", "1 Free PT Session", "Open 6am - 10pm"],
      popular: false,
      duration: 30,
      accessLevel: "basic",
      trainerSupport: false,
    },
    {
      name: "Elite",
      price: "59.00",
      features: ["24/7 Gym Access", "All Group Classes Included", "Sauna & Steam Room", "Monthly Body Composition Analysis", "Nutrition Guide"],
      popular: true,
      duration: 30,
      accessLevel: "standard",
      trainerSupport: false,
    },
    {
      name: "VIP",
      price: "99.00",
      features: ["Everything in Elite", "4 Personal Training Sessions/mo", "Priority Class Booking", "Free Guest Pass (Weekends)", "Private Locker"],
      popular: false,
      duration: 30,
      accessLevel: "premium",
      trainerSupport: true,
    },
  ]);

  const scheduleData = [
    { time: "06:00 AM", classes: { mon: "HIIT", tue: "Yoga Flow", wed: "HIIT", thu: "Yoga Flow", fri: "Spin Cycle", sat: "Open Gym" } },
    { time: "09:00 AM", classes: { mon: "Power Lift", tue: "Core Blast", wed: "Power Lift", thu: "Core Blast", fri: "CrossFit", sat: "Team WOD" } },
    { time: "12:00 PM", classes: { mon: "Lunch Crunch", tue: "Boxercise", wed: "Lunch Crunch", thu: "Boxercise", fri: "Mobility", sat: "Open Gym" } },
    { time: "05:00 PM", classes: { mon: "Body Pump", tue: "Zumba", wed: "Body Pump", thu: "Zumba", fri: "Spin Cycle", sat: "Open Gym" } },
    { time: "07:00 PM", classes: { mon: "MMA Basics", tue: "Pilates", wed: "MMA Basics", thu: "Pilates", fri: "Deadlift Clinic" } },
  ];

  const classValues: { name: string; day: string; time: string; capacity: number; enrolled: number }[] = [];
  for (const slot of scheduleData) {
    for (const [day, name] of Object.entries(slot.classes)) {
      classValues.push({
        name,
        day,
        time: slot.time,
        capacity: 20,
        enrolled: Math.floor(Math.random() * 15),
      });
    }
  }
  await db.insert(classes).values(classValues);

  await db.insert(products).values([
    {
      name: "Elite Power Whey Isolate",
      category: "Supplements",
      price: "49.99",
      rating: "4.8",
      image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Pre-Workout Xtreme",
      category: "Supplements",
      price: "39.99",
      rating: "4.6",
      image: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Heavy Duty Lifting Belt",
      category: "Gear",
      price: "55.00",
      rating: "4.9",
      image: "https://images.unsplash.com/photo-1584865288642-42078afe6942?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Elite Power Performance Tee",
      category: "Apparel",
      price: "29.99",
      rating: "4.5",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "Premium Wrist Wraps",
      category: "Gear",
      price: "19.99",
      rating: "4.7",
      image: "https://images.unsplash.com/photo-1562771242-a02d9096c85c?auto=format&fit=crop&q=80&w=400",
    },
    {
      name: "BCAA Recovery Blend",
      category: "Supplements",
      price: "34.99",
      rating: "4.4",
      image: "https://images.unsplash.com/photo-1579722820308-d74e571900a9?auto=format&fit=crop&q=80&w=400",
    },
  ]);

  console.log("Database seeded successfully");
}
