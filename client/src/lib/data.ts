import { Dumbbell, Users, Clock, Trophy, Target, HeartPulse } from "lucide-react";

export const SERVICES = [
  {
    icon: Dumbbell,
    title: "Heavy Lifting",
    description: "State-of-the-art free weights and resistance machines for maximum gains."
  },
  {
    icon: Users,
    title: "Group Classes",
    description: "High-energy group sessions led by expert instructors to keep you motivated."
  },
  {
    icon: HeartPulse,
    title: "Cardio Center",
    description: "Latest treadmills, rowers, and bikes with heart rate monitoring integration."
  },
  {
    icon: Target,
    title: "Personal Training",
    description: "1-on-1 coaching to build a custom roadmap for your specific fitness goals."
  },
  {
    icon: Trophy,
    title: "Competition Prep",
    description: "Specialized coaching for bodybuilding, powerlifting, and athletic competitions."
  },
  {
    icon: Clock,
    title: "24/7 Access",
    description: "Train on your schedule with round-the-clock access to all facilities."
  }
];

export const TRAINERS = [
  {
    id: 1,
    name: "Alex 'The Hammer' Sterling",
    role: "Head Strength Coach",
    specialty: "Powerlifting & Hypertrophy",
    image: "/images/trainer_1.jpg",
    bio: "Former competitive bodybuilder with 15 years of experience in sculpting elite physiques."
  },
  {
    id: 2,
    name: "Sarah Jenkins",
    role: "HIIT & Cardio Specialist",
    specialty: "Endurance & Fat Loss",
    image: "/images/trainer_2.jpg",
    bio: "Certified CrossFit coach helping you push past your limits and discover your true potential."
  },
  {
    id: 3,
    name: "Marcus Thorne",
    role: "Performance Coach",
    specialty: "Athletic Conditioning",
    image: "/images/trainer_3.jpg",
    bio: "Specializes in sports-specific training to improve speed, agility, and explosive power."
  }
];

export const PLANS = [
  {
    id: "basic",
    name: "Iron Starter",
    price: "29",
    features: [
      "Access to Gym Floor",
      "Locker Room Access",
      "1 Free PT Session",
      "Open 6am - 10pm"
    ]
  },
  {
    id: "pro",
    name: "Forged Elite",
    price: "59",
    popular: true,
    features: [
      "24/7 Gym Access",
      "All Group Classes Included",
      "Sauna & Steam Room",
      "Monthly Body Composition Analysis",
      "Nutrition Guide"
    ]
  },
  {
    id: "vip",
    name: "Titanium VIP",
    price: "99",
    features: [
      "Everything in Forged Elite",
      "4 Personal Training Sessions/mo",
      "Priority Class Booking",
      "Free Guest Pass (Weekends)",
      "Private Locker"
    ]
  }
];

export const SCHEDULE = [
  { time: "06:00 AM", mon: "HIIT", tue: "Yoga Flow", wed: "HIIT", thu: "Yoga Flow", fri: "Spin Cycle", sat: "Open Gym", sun: "Rest" },
  { time: "09:00 AM", mon: "Power Lift", tue: "Core Blast", wed: "Power Lift", thu: "Core Blast", fri: "CrossFit", sat: "Team WOD", sun: "Yoga" },
  { time: "12:00 PM", mon: "Lunch Crunch", tue: "Boxercise", wed: "Lunch Crunch", thu: "Boxercise", fri: "Mobility", sat: "Open Gym", sun: "Rest" },
  { time: "05:00 PM", mon: "Body Pump", tue: "Zumba", wed: "Body Pump", thu: "Zumba", fri: "Spin Cycle", sat: "Open Gym", sun: "Rest" },
  { time: "07:00 PM", mon: "MMA Basics", tue: "Pilates", wed: "MMA Basics", thu: "Pilates", fri: "Deadlift Clinic", sat: "Rest", sun: "Rest" },
];
