import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Clock, RefreshCw, Mail, Dumbbell, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export default function VerifyEmail() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [verified, setVerified] = useState(false);

  const searchParams = new URLSearchParams(window.location.search);
  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [countdown, setCountdown] = useState(60);
  const [resendCount, setResendCount] = useState(0);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown(c => c - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    if (!email) {
      setLocation("/register");
    }
  }, [email, setLocation]);

  const verifyMutation = useMutation({
    mutationFn: async () => {
      const otpStr = otp.join("");
      if (otpStr.length !== 6) throw new Error("Please enter all 6 digits.");
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, otp: otpStr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      return data;
    },
    onSuccess: (data) => {
      setVerified(true);
      queryClient.setQueryData(["auth"], data);
      setTimeout(() => {
        setLocation("/admission");
      }, 2000);
    },
    onError: (err: Error) => {
      toast({ title: "Verification Failed", description: err.message, variant: "destructive" });
      setOtp(["", "", "", "", "", ""]);
      otpRefs.current[0]?.focus();
    },
  });

  const resendMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/resend-otp", {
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

  if (!email) return null;

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-primary relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[url('/images/class-group.jpg')] bg-cover bg-center opacity-20" />
        <div className="relative z-10 text-center p-12">
          <h2 className="text-5xl font-heading font-bold text-white mb-6">Almost There</h2>
          <p className="text-xl text-white/80 max-w-md mx-auto">
            Verify your email to unlock your fitness journey with us.
          </p>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center p-8">
        <div className="max-w-md w-full">
          <div className="mb-8 text-center lg:text-left">
            <Link href="/" className="inline-flex items-center gap-2 group mb-6">
              <Dumbbell className="h-8 w-8 text-primary" />
              <span className="font-heading font-bold text-2xl tracking-tighter text-gray-900">
                ELITE <span className="text-primary">POWER GYM</span>
              </span>
            </Link>
          </div>

          <AnimatePresence mode="wait">
            {!verified ? (
              <motion.div
                key="otp"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center" data-testid="otp-section">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Mail className="w-8 h-8 text-primary" />
                  </div>
                  <h1 className="text-2xl font-heading font-bold text-gray-900 mb-2" data-testid="text-verify-title">Verify Your Email</h1>
                  <p className="text-sm text-gray-500 mb-8">
                    We've sent a 6-digit verification code to{" "}
                    <strong className="text-gray-700">{email}</strong>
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
                    className="w-full py-3.5 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                  >
                    {verifyMutation.isPending ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        Verify & Continue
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

                  <p className="text-xs text-gray-400 mt-6">
                    Code expires in 10 minutes. Check your spam folder if you don't see the email.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", duration: 0.5 }}
              >
                <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-12 text-center" data-testid="success-section">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2, stiffness: 200 }}
                    className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6"
                  >
                    <CheckCircle2 className="w-10 h-10 text-emerald-500" />
                  </motion.div>
                  <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3">Email Verified!</h2>
                  <p className="text-gray-500 mb-2">
                    Your account is now active. Redirecting you to the next step...
                  </p>
                  <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mt-4" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
