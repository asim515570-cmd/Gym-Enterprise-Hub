import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Send, CheckCircle2, Mail, Phone, User, Target, Dumbbell } from "lucide-react";

export default function Inquiry() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState("");

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", age: "", weight: "",
    goal: "", service: "", preferredTime: "",
  });

  const goals = ["Weight Loss", "Muscle Gain", "General Fitness", "Strength Training", "Endurance", "Flexibility"];
  const services = ["Personal Training", "Group Classes", "Heavy Lifting", "Cardio Training", "CrossFit", "MMA Training", "Yoga & Pilates"];
  const times = ["Morning (6AM-10AM)", "Midday (10AM-2PM)", "Afternoon (2PM-6PM)", "Evening (6PM-10PM)", "Anytime"];

  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      const body: any = { ...formData };
      if (body.age && body.age !== "") {
        body.age = Number(body.age);
      } else {
        delete body.age;
      }
      if (body.weight && body.weight !== "") {
        body.weight = String(body.weight);
      } else {
        delete body.weight;
      }
      if (!body.goal) delete body.goal;
      if (!body.service) delete body.service;
      if (!body.preferredTime) delete body.preferredTime;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      setSubmittedName(formData.name);
      setSubmitted(true);
    },
    onError: (err: Error) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.goal || !formData.service || !formData.preferredTime) {
      toast({ title: "Missing Fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    submitMutation.mutate();
  };

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-4" data-testid="text-inquiry-title">
              {submitted ? "Inquiry Submitted!" : "Start Your Fitness Journey"}
            </h1>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              {submitted
                ? "Thank you for your interest in Elite Power Gym!"
                : "Fill out the form below and our team will get back to you shortly."}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <AnimatePresence mode="wait">
          {!submitted && (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8" data-testid="inquiry-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text" required
                        value={formData.name}
                        onChange={e => handleFieldChange("name", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        placeholder="Enter your full name"
                        data-testid="input-name"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="email" required
                        value={formData.email}
                        onChange={e => handleFieldChange("email", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        placeholder="your@email.com"
                        data-testid="input-email"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number *</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="tel" required
                        value={formData.phone}
                        onChange={e => handleFieldChange("phone", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        placeholder="03XX-XXXXXXX"
                        data-testid="input-phone"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Age</label>
                      <input
                        type="number" min="10" max="80"
                        value={formData.age}
                        onChange={e => handleFieldChange("age", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        placeholder="Age"
                        data-testid="input-age"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Weight (kg)</label>
                      <input
                        type="number" min="30" max="200" step="0.1"
                        value={formData.weight}
                        onChange={e => handleFieldChange("weight", e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm"
                        placeholder="kg"
                        data-testid="input-weight"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Fitness Goal *</label>
                    <div className="relative">
                      <Target className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        required
                        value={formData.goal}
                        onChange={e => handleFieldChange("goal", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm appearance-none bg-white"
                        data-testid="select-goal"
                      >
                        <option value="">Select your goal</option>
                        {goals.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Service Interest *</label>
                    <div className="relative">
                      <Dumbbell className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <select
                        required
                        value={formData.service}
                        onChange={e => handleFieldChange("service", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm appearance-none bg-white"
                        data-testid="select-service"
                      >
                        <option value="">Select a service</option>
                        {services.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferred Time *</label>
                    <select
                      required
                      value={formData.preferredTime}
                      onChange={e => handleFieldChange("preferredTime", e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm appearance-none bg-white"
                      data-testid="select-time"
                    >
                      <option value="">Select preferred time</option>
                      {times.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitMutation.isPending}
                  data-testid="button-submit-inquiry"
                  className="w-full mt-6 py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                >
                  {submitMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Inquiry
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          )}

          {submitted && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", duration: 0.5 }}
            >
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-12 text-center" data-testid="success-section">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
                  className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                </motion.div>
                <h3 className="text-2xl font-heading font-bold text-gray-900 mb-3">Inquiry Submitted!</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  Thank you, <strong>{submittedName}</strong>! Your inquiry has been submitted successfully. Our team will contact you shortly.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href="/"
                    className="px-6 py-3 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all text-sm"
                    data-testid="link-back-home"
                  >
                    Back to Home
                  </a>
                  <a
                    href="/pricing"
                    className="px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all text-sm"
                    data-testid="link-view-pricing"
                  >
                    View Pricing
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
