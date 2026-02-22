import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Shield, Clock, CheckCircle2, RefreshCw, Mail, Phone, User, Target, Dumbbell } from "lucide-react";

type Step = "form" | "otp" | "success";

declare global {
  interface Window {
    grecaptcha: any;
    onRecaptchaLoad: () => void;
  }
}

export default function Inquiry() {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", age: "", weight: "",
    goal: "", service: "", preferredTime: "",
  });

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [countdown, setCountdown] = useState(0);
  const [resendCount, setResendCount] = useState(0);

  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);
  const recaptchaRef = useRef<HTMLDivElement>(null);
  const recaptchaWidgetId = useRef<number | null>(null);

  const { data: recaptchaConfig } = useQuery({
    queryKey: ["recaptcha-config"],
    queryFn: () => fetch("/api/recaptcha-site-key").then(r => r.json()),
  });

  useEffect(() => {
    if (!recaptchaConfig?.siteKey) return;
    if (document.querySelector('script[src*="recaptcha"]')) {
      if (window.grecaptcha) {
        setRecaptchaLoaded(true);
      }
      return;
    }

    window.onRecaptchaLoad = () => setRecaptchaLoaded(true);
    const script = document.createElement("script");
    script.src = "https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, [recaptchaConfig]);

  useEffect(() => {
    if (recaptchaLoaded && recaptchaRef.current && recaptchaConfig?.siteKey && step === "form") {
      if (recaptchaWidgetId.current !== null) return;
      try {
        recaptchaWidgetId.current = window.grecaptcha.render(recaptchaRef.current, {
          sitekey: recaptchaConfig.siteKey,
          callback: (token: string) => setRecaptchaToken(token),
          "expired-callback": () => setRecaptchaToken(""),
        });
      } catch (e) {
        // Widget may already be rendered
      }
    }
  }, [recaptchaLoaded, step, recaptchaConfig]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const body = { ...formData, recaptchaToken };
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      setEmail(formData.email);
      setName(formData.name);
      setStep("otp");
      setCountdown(60);
      toast({ title: "Code Sent", description: "Please check your email for the verification code." });
    },
    onError: (err: Error) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const otpStr = otp.join("");
      if (otpStr.length !== 6) throw new Error("Please enter all 6 digits.");
      const res = await fetch("/api/inquiry/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpStr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      setStep("success");
    },
    onError: (err: Error) => {
      toast({ title: "Verification Failed", description: err.message, variant: "destructive" });
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/inquiry/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: () => {
      setCountdown(60);
      setResendCount(c => c + 1);
      setOtp(["", "", "", "", "", ""]);
      toast({ title: "Code Resent", description: "A new verification code has been sent." });
    },
    onError: (err: Error) => {
      toast({ title: "Resend Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const newOtp = [...otp];
    for (let i = 0; i < pasted.length; i++) {
      newOtp[i] = pasted[i];
    }
    setOtp(newOtp);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  };

  const goals = ["Weight Loss", "Muscle Gain", "General Fitness", "Strength Training", "Endurance", "Flexibility"];
  const services = ["Personal Training", "Group Classes", "Heavy Lifting", "Cardio Training", "CrossFit", "MMA Training", "Yoga & Pilates"];
  const times = ["Morning (6AM-10AM)", "Midday (10AM-2PM)", "Afternoon (2PM-6PM)", "Evening (6PM-10PM)", "Anytime"];

  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone || !formData.goal || !formData.service || !formData.preferredTime) {
      toast({ title: "Missing Fields", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }
    if (!recaptchaToken) {
      toast({ title: "Verification Required", description: "Please complete the reCAPTCHA verification.", variant: "destructive" });
      return;
    }
    submitMutation.mutate();
  };

  return (
    <div className="pt-20">
      <div className="bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50 py-16 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-gray-200 shadow-sm mb-6">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-gray-600">Secure Inquiry</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-gray-900 mb-4" data-testid="text-inquiry-title">
              {step === "form" ? "Start Your Fitness Journey" : step === "otp" ? "Verify Your Email" : "Inquiry Submitted!"}
            </h1>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              {step === "form"
                ? "Fill out the form below and our team will get back to you shortly."
                : step === "otp"
                ? `We've sent a 6-digit code to ${email}`
                : "Thank you for your interest in Elite Power Gym!"}
            </p>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <AnimatePresence mode="wait">
          {step === "form" && (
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

                <div className="mt-6 flex justify-center">
                  <div ref={recaptchaRef} data-testid="recaptcha-widget" />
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
                      Sending...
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

          {step === "otp" && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 text-center" data-testid="otp-section">
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Mail className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">Enter Verification Code</h3>
                <p className="text-sm text-gray-500 mb-8">
                  We've sent a 6-digit code to <strong className="text-gray-700">{email}</strong>
                </p>

                <div className="flex justify-center gap-3 mb-8" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => { otpRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      data-testid={`otp-input-${i}`}
                      className="w-12 h-14 text-center text-xl font-bold border-2 border-gray-200 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  ))}
                </div>

                <button
                  onClick={() => verifyMutation.mutate()}
                  disabled={verifyMutation.isPending || otp.some(d => !d)}
                  data-testid="button-verify-otp"
                  className="w-full py-3.5 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                >
                  {verifyMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Verify Code
                    </>
                  )}
                </button>

                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                  {countdown > 0 ? (
                    <>
                      <Clock className="w-4 h-4" />
                      <span>Resend code in <strong className="text-gray-700">{countdown}s</strong></span>
                    </>
                  ) : (
                    <button
                      onClick={() => resendMutation.mutate()}
                      disabled={resendMutation.isPending || resendCount >= 3}
                      data-testid="button-resend-otp"
                      className="text-primary font-medium hover:underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-4 h-4 ${resendMutation.isPending ? "animate-spin" : ""}`} />
                      {resendCount >= 3 ? "Max resends reached" : "Resend Code"}
                    </button>
                  )}
                </div>

                {resendCount > 0 && resendCount < 3 && (
                  <p className="text-xs text-gray-400 mt-2">{3 - resendCount} resend(s) remaining</p>
                )}
              </div>
            </motion.div>
          )}

          {step === "success" && (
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
                <h3 className="text-2xl font-heading font-bold text-gray-900 mb-3">Inquiry Verified!</h3>
                <p className="text-gray-500 mb-8 max-w-md mx-auto">
                  Thank you, <strong>{name}</strong>! Your inquiry has been submitted and verified. Our team will contact you shortly.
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
