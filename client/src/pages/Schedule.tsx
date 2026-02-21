import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Users, Filter, Calendar, ChevronLeft, ChevronRight, Dumbbell } from "lucide-react";

type ClassCategory = "all" | "strength" | "cardio" | "personal";

const CLASS_CATEGORIES: Record<string, { category: ClassCategory; color: string; bg: string; border: string; badge: string; hoverBg: string; text: string }> = {
  "Power Lift": { category: "strength", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", hoverBg: "hover:bg-blue-100", text: "Strength" },
  "Body Pump": { category: "strength", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", hoverBg: "hover:bg-blue-100", text: "Strength" },
  "Deadlift Clinic": { category: "strength", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", hoverBg: "hover:bg-blue-100", text: "Strength" },
  "Core Blast": { category: "strength", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", hoverBg: "hover:bg-blue-100", text: "Strength" },
  "HIIT": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Spin Cycle": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "CrossFit": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Zumba": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Boxercise": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Lunch Crunch": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Team WOD": { category: "cardio", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", badge: "bg-emerald-100 text-emerald-700", hoverBg: "hover:bg-emerald-100", text: "Cardio" },
  "Yoga Flow": { category: "personal", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-100 text-orange-700", hoverBg: "hover:bg-orange-100", text: "Personal Training" },
  "Pilates": { category: "personal", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-100 text-orange-700", hoverBg: "hover:bg-orange-100", text: "Personal Training" },
  "Mobility": { category: "personal", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-100 text-orange-700", hoverBg: "hover:bg-orange-100", text: "Personal Training" },
  "MMA Basics": { category: "personal", color: "text-purple-700", bg: "bg-purple-50", border: "border-purple-200", badge: "bg-purple-100 text-purple-700", hoverBg: "hover:bg-purple-100", text: "Competition Prep" },
  "Open Gym": { category: "strength", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-100 text-blue-700", hoverBg: "hover:bg-blue-100", text: "Strength" },
};

const DEFAULT_STYLE = { category: "cardio" as ClassCategory, color: "text-gray-700", bg: "bg-gray-50", border: "border-gray-200", badge: "bg-gray-100 text-gray-700", hoverBg: "hover:bg-gray-100", text: "General" };

function getClassStyle(name: string) {
  return CLASS_CATEGORIES[name] || DEFAULT_STYLE;
}

const DURATIONS: Record<string, string> = {
  "06:00 AM": "60 min",
  "09:00 AM": "45 min",
  "12:00 PM": "30 min",
  "05:00 PM": "50 min",
  "07:00 PM": "60 min",
};

const FULL_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SHORT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const DAY_MAP: Record<string, string> = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };

function getCurrentDayIndex() {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

export default function Schedule() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<ClassCategory>("all");
  const [activeDay, setActiveDay] = useState(getCurrentDayIndex());

  const { data: classes, isLoading } = useQuery({
    queryKey: ["classes"],
    queryFn: () => fetch("/api/classes", { credentials: "include" }).then(r => r.json()),
  });

  const { data: trainers } = useQuery({
    queryKey: ["trainers"],
    queryFn: () => fetch("/api/trainers", { credentials: "include" }).then(r => r.json()),
  });

  const bookMutation = useMutation({
    mutationFn: async (classId: number) => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ classId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Booking failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Class Booked", description: "You've been booked into this class." });
      queryClient.invalidateQueries({ queryKey: ["classes"] });
    },
    onError: (err: Error) => {
      toast({ title: "Booking Failed", description: err.message, variant: "destructive" });
    },
  });

  const trainerMap = useMemo(() => {
    if (!trainers) return {};
    const map: Record<number, string> = {};
    trainers.forEach((t: any) => { map[t.id] = t.name; });
    return map;
  }, [trainers]);

  const groupedByDay = useMemo(() => {
    if (!classes) return {};
    const grouped: Record<string, any[]> = {};
    SHORT_DAYS.forEach(d => { grouped[d] = []; });
    classes.forEach((cls: any) => {
      const day = cls.day.charAt(0).toUpperCase() + cls.day.slice(1).toLowerCase();
      const shortDay = day.substring(0, 3);
      if (grouped[shortDay]) {
        grouped[shortDay].push(cls);
      }
    });
    Object.keys(grouped).forEach(d => {
      grouped[d].sort((a: any, b: any) => {
        const ta = a.time.replace(/ AM| PM/, (m: string) => m);
        const tb = b.time.replace(/ AM| PM/, (m: string) => m);
        return ta.localeCompare(tb);
      });
    });
    return grouped;
  }, [classes]);

  const filteredClasses = useMemo(() => {
    const result: Record<string, any[]> = {};
    Object.keys(groupedByDay).forEach(day => {
      result[day] = groupedByDay[day].filter((cls: any) => {
        if (filter === "all") return true;
        const style = getClassStyle(cls.name);
        return style.category === filter;
      });
    });
    return result;
  }, [groupedByDay, filter]);

  const timeSlots = useMemo(() => {
    if (!classes) return [];
    const times = new Set<string>();
    classes.forEach((cls: any) => times.add(cls.time));
    return Array.from(times).sort();
  }, [classes]);

  const currentDayIndex = getCurrentDayIndex();
  const currentShortDay = SHORT_DAYS[activeDay];

  const filterOptions: { value: ClassCategory; label: string; color: string }[] = [
    { value: "all", label: "All Classes", color: "bg-gray-100 text-gray-700" },
    { value: "strength", label: "Strength", color: "bg-blue-100 text-blue-700" },
    { value: "cardio", label: "Cardio", color: "bg-emerald-100 text-emerald-700" },
    { value: "personal", label: "Personal Training", color: "bg-orange-100 text-orange-700" },
  ];

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm mb-6">
              <Calendar className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-gray-600">Weekly Timetable</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-4" data-testid="text-schedule-title">Class Schedule</h1>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Pick your class, book your spot, and show up ready to work.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8"
        >
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-medium text-gray-500">Filter:</span>
          </div>
          <div className="flex flex-wrap gap-2" data-testid="filter-buttons">
            {filterOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                data-testid={`filter-${opt.value}`}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  filter === opt.value
                    ? `${opt.color} ring-2 ring-offset-1 ring-primary/30 shadow-sm`
                    : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="flex items-center gap-3 mb-6">
          <div className="flex gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
              <span className="w-2 h-2 bg-blue-500 rounded-full"></span> Strength
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Cardio
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-700 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
              <span className="w-2 h-2 bg-orange-500 rounded-full"></span> Personal Training
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              <span className="w-2 h-2 bg-purple-500 rounded-full"></span> Competition Prep
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-7 gap-4">
            {[1, 2, 3, 4, 5, 6, 7].map(i => (
              <div key={i} className="space-y-3">
                <div className="h-10 w-full animate-pulse bg-gray-200 rounded-xl" />
                <div className="h-32 w-full animate-pulse bg-gray-100 rounded-xl" />
                <div className="h-32 w-full animate-pulse bg-gray-100 rounded-xl" />
                <div className="h-32 w-full animate-pulse bg-gray-100 rounded-xl" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="hidden lg:block">
              <div className="grid grid-cols-7 gap-3 mb-4">
                {SHORT_DAYS.map((day, idx) => {
                  const isToday = idx === currentDayIndex;
                  return (
                    <motion.div
                      key={day}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className={`text-center py-3 rounded-xl font-heading font-bold text-sm tracking-wide transition-colors ${
                        isToday
                          ? "bg-primary text-white shadow-md shadow-primary/20"
                          : "bg-gray-100 text-gray-600"
                      }`}
                      data-testid={`day-header-${day}`}
                    >
                      <div className="text-xs opacity-70 mb-0.5">{isToday ? "Today" : ""}</div>
                      {FULL_DAYS[idx]}
                    </motion.div>
                  );
                })}
              </div>

              {timeSlots.map((time, tIdx) => {
                const hasAny = SHORT_DAYS.some(d =>
                  (filteredClasses[d] || []).some((c: any) => c.time === time)
                );
                if (!hasAny) return null;

                return (
                  <div key={time} className="mb-2">
                    <div className="flex items-center gap-2 mb-2 pl-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">{time}</span>
                      <div className="flex-1 h-px bg-gray-100" />
                    </div>
                    <div className="grid grid-cols-7 gap-3">
                      {SHORT_DAYS.map((day, dIdx) => {
                        const cls = (filteredClasses[day] || []).find((c: any) => c.time === time);
                        if (!cls) {
                          return <div key={day} className="min-h-[120px]" />;
                        }
                        const style = getClassStyle(cls.name);
                        const spotsLeft = (cls.capacity || 20) - (cls.enrolled || 0);
                        const trainerName = cls.trainerId ? trainerMap[cls.trainerId] : null;
                        const isToday = dIdx === currentDayIndex;

                        return (
                          <motion.div
                            key={day}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: tIdx * 0.05 + dIdx * 0.02 }}
                            whileHover={{ y: -4, boxShadow: "0 8px 25px -5px rgba(0,0,0,0.1)" }}
                            className={`${style.bg} ${style.border} border rounded-xl p-3 min-h-[120px] flex flex-col justify-between cursor-pointer transition-all duration-200 ${
                              isToday ? "ring-2 ring-primary/20" : ""
                            }`}
                            data-testid={`class-card-${cls.id}`}
                          >
                            <div>
                              <span className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full ${style.badge} mb-2`}>
                                {style.text}
                              </span>
                              <h4 className={`font-heading font-bold text-sm leading-tight ${style.color}`}>
                                {cls.name}
                              </h4>
                              {trainerName && (
                                <p className="text-[11px] text-gray-500 mt-1">{trainerName}</p>
                              )}
                            </div>
                            <div className="mt-2">
                              <div className="flex items-center justify-between text-[10px] text-gray-500 mb-2">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> {DURATIONS[time] || "45 min"}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Users className="w-3 h-3" />
                                  <span className={spotsLeft <= 3 ? "text-red-600 font-semibold" : ""}>
                                    {spotsLeft} left
                                  </span>
                                </span>
                              </div>
                              {user ? (
                                <button
                                  onClick={() => bookMutation.mutate(cls.id)}
                                  disabled={bookMutation.isPending || spotsLeft <= 0}
                                  data-testid={`book-btn-${cls.id}`}
                                  className={`w-full py-1.5 rounded-lg text-[11px] font-bold transition-all duration-200 ${
                                    spotsLeft <= 0
                                      ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                      : `${style.badge} hover:opacity-80 active:scale-95`
                                  }`}
                                >
                                  {spotsLeft <= 0 ? "Full" : "Book Now"}
                                </button>
                              ) : (
                                <a
                                  href="/login"
                                  className={`block w-full py-1.5 rounded-lg text-[11px] font-bold text-center ${style.badge} hover:opacity-80 transition-all`}
                                >
                                  Sign in to Book
                                </a>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {timeSlots.every(time =>
                !SHORT_DAYS.some(d => (filteredClasses[d] || []).some((c: any) => c.time === time))
              ) && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20"
                >
                  <Dumbbell className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-400 text-lg font-medium" data-testid="text-empty-schedule">No classes scheduled for this time.</p>
                  <p className="text-gray-300 text-sm mt-1">Try a different filter or check back later.</p>
                </motion.div>
              )}
            </div>

            <div className="lg:hidden">
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={() => setActiveDay(prev => (prev === 0 ? 6 : prev - 1))}
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                  data-testid="button-prev-day"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <h2 className="font-heading font-bold text-xl text-gray-900">
                  {FULL_DAYS[activeDay]}
                  {activeDay === currentDayIndex && (
                    <span className="ml-2 text-xs font-normal bg-primary/10 text-primary px-2 py-0.5 rounded-full">Today</span>
                  )}
                </h2>
                <button
                  onClick={() => setActiveDay(prev => (prev === 6 ? 0 : prev + 1))}
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
                  data-testid="button-next-day"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              <div className="flex gap-1.5 mb-6 overflow-x-auto pb-2">
                {SHORT_DAYS.map((day, idx) => (
                  <button
                    key={day}
                    onClick={() => setActiveDay(idx)}
                    data-testid={`mobile-day-${day}`}
                    className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                      idx === activeDay
                        ? "bg-primary text-white shadow-md shadow-primary/20"
                        : idx === currentDayIndex
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDay}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  {(filteredClasses[currentShortDay] || []).length === 0 ? (
                    <div className="text-center py-16">
                      <Dumbbell className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-400 font-medium" data-testid="text-empty-mobile">No classes scheduled for this time.</p>
                      <p className="text-gray-300 text-sm mt-1">Try a different filter or day.</p>
                    </div>
                  ) : (
                    (filteredClasses[currentShortDay] || []).map((cls: any, idx: number) => {
                      const style = getClassStyle(cls.name);
                      const spotsLeft = (cls.capacity || 20) - (cls.enrolled || 0);
                      const trainerName = cls.trainerId ? trainerMap[cls.trainerId] : null;

                      return (
                        <motion.div
                          key={cls.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          whileTap={{ scale: 0.98 }}
                          className={`${style.bg} ${style.border} border rounded-2xl p-4 shadow-sm`}
                          data-testid={`mobile-class-card-${cls.id}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${style.badge}`}>
                                  {style.text}
                                </span>
                                <span className="text-[10px] text-gray-400 font-mono">{cls.time}</span>
                              </div>
                              <h3 className={`font-heading font-bold text-lg ${style.color}`}>{cls.name}</h3>
                              {trainerName && (
                                <p className="text-xs text-gray-500 mt-0.5">{trainerName}</p>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">
                                <Clock className="w-3.5 h-3.5" /> {DURATIONS[cls.time] || "45 min"}
                              </div>
                              <div className={`flex items-center gap-1 text-xs ${spotsLeft <= 3 ? "text-red-600 font-semibold" : "text-gray-500"}`}>
                                <Users className="w-3.5 h-3.5" /> {spotsLeft} spots
                              </div>
                            </div>
                          </div>
                          <div className="mt-3">
                            {user ? (
                              <button
                                onClick={() => bookMutation.mutate(cls.id)}
                                disabled={bookMutation.isPending || spotsLeft <= 0}
                                data-testid={`mobile-book-btn-${cls.id}`}
                                className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                                  spotsLeft <= 0
                                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                                    : `${style.badge} hover:opacity-80 active:scale-95`
                                }`}
                              >
                                {spotsLeft <= 0 ? "Class Full" : "Book Now"}
                              </button>
                            ) : (
                              <a
                                href="/login"
                                className={`block w-full py-2.5 rounded-xl text-sm font-bold text-center ${style.badge} hover:opacity-80 transition-all`}
                              >
                                Sign in to Book
                              </a>
                            )}
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
