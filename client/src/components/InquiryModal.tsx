import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Weight,
  Target,
  Clock,
  Dumbbell,
  X,
  Loader2,
  CheckCircle,
  MessageCircle,
} from "lucide-react";
import { useLocation } from "wouter";

interface InquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceName: string;
}

interface FormData {
  name: string;
  phone: string;
  email: string;
  age: string;
  weight: string;
  goal: string;
  preferredTime: string;
}

interface FormErrors {
  name?: string;
  phone?: string;
  email?: string;
  age?: string;
  weight?: string;
  goal?: string;
  preferredTime?: string;
}

export default function InquiryModal({ isOpen, onClose, serviceName }: InquiryModalProps) {
  const [, navigate] = useLocation();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    phone: "",
    email: "",
    age: "",
    weight: "",
    goal: "",
    preferredTime: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const resetForm = useCallback(() => {
    setFormData({ name: "", phone: "", email: "", age: "", weight: "", goal: "", preferredTime: "" });
    setErrors({});
    setSubmitted(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen, resetForm]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  const mutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const res = await apiRequest("POST", "/api/leads", data);
      return res.json();
    },
    onSuccess: () => {
      setSubmitted(true);
    },
  });

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.name.trim()) newErrors.name = "Full name is required";
    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^\+?[0-9\s\-()]{7,20}$/.test(formData.phone)) {
      newErrors.phone = "Invalid phone number format";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!formData.age.trim()) {
      newErrors.age = "Age is required";
    } else if (isNaN(Number(formData.age)) || Number(formData.age) < 1) {
      newErrors.age = "Please enter a valid age";
    }
    if (!formData.weight.trim()) {
      newErrors.weight = "Weight is required";
    } else if (isNaN(Number(formData.weight)) || Number(formData.weight) < 1) {
      newErrors.weight = "Please enter a valid weight";
    }
    if (!formData.goal) newErrors.goal = "Please select a fitness goal";
    if (!formData.preferredTime) newErrors.preferredTime = "Please select a preferred time";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      age: Number(formData.age),
      weight: formData.weight.trim(),
      goal: formData.goal,
      service: serviceName,
      preferredTime: formData.preferredTime,
    });
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const inputClass = (field: keyof FormErrors) =>
    `w-full pl-10 pr-4 py-2.5 rounded-lg border bg-white text-gray-900 placeholder:text-gray-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
      errors[field] ? "border-red-400" : "border-gray-300"
    }`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            data-testid="modal-inquiry"
            className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto z-10"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            <button
              data-testid="button-close-modal"
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors z-20"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="p-6 sm:p-8">
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    className="text-center py-8"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                    >
                      <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    </motion.div>
                    <h3
                      data-testid="text-success-message"
                      className="text-2xl font-bold text-gray-900 mb-2"
                    >
                      Thank you for your interest in Elite Power Gym!
                    </h3>
                    <p className="text-gray-500 mb-8">
                      Our team will contact you within 24 hours.
                    </p>
                    <div className="space-y-3">
                      <Button
                        data-testid="button-whatsapp"
                        className="w-full rounded-lg font-bold bg-green-500 hover:bg-green-600 text-white border-green-600"
                        onClick={() => window.open("https://wa.me/923001234567", "_blank")}
                      >
                        <MessageCircle className="h-5 w-5 mr-2" />
                        Chat on WhatsApp
                      </Button>
                      <Button
                        data-testid="link-pricing"
                        variant="outline"
                        className="w-full rounded-lg font-bold"
                        onClick={() => {
                          onClose();
                          navigate("/pricing");
                        }}
                      >
                        View Pricing
                      </Button>
                      <Button
                        variant="ghost"
                        className="w-full rounded-lg text-gray-500"
                        onClick={onClose}
                      >
                        Close
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">Inquire Now</h2>
                    <p className="text-gray-500 text-sm mb-6">
                      Fill in your details and we'll get back to you shortly.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            data-testid="input-lead-name"
                            type="text"
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={(e) => handleChange("name", e.target.value)}
                            className={inputClass("name")}
                          />
                        </div>
                        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              data-testid="input-lead-phone"
                              type="tel"
                              placeholder="Phone Number"
                              value={formData.phone}
                              onChange={(e) => handleChange("phone", e.target.value)}
                              className={inputClass("phone")}
                            />
                          </div>
                          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                        </div>
                        <div>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              data-testid="input-lead-email"
                              type="email"
                              placeholder="Email Address"
                              value={formData.email}
                              onChange={(e) => handleChange("email", e.target.value)}
                              className={inputClass("email")}
                            />
                          </div>
                          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              data-testid="input-lead-age"
                              type="number"
                              placeholder="Age"
                              value={formData.age}
                              onChange={(e) => handleChange("age", e.target.value)}
                              className={inputClass("age")}
                            />
                          </div>
                          {errors.age && <p className="text-red-500 text-xs mt-1">{errors.age}</p>}
                        </div>
                        <div>
                          <div className="relative">
                            <Weight className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                              data-testid="input-lead-weight"
                              type="number"
                              placeholder="Weight (kg)"
                              value={formData.weight}
                              onChange={(e) => handleChange("weight", e.target.value)}
                              className={inputClass("weight")}
                            />
                          </div>
                          {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight}</p>}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <div className="relative">
                            <Target className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <select
                              data-testid="select-lead-goal"
                              value={formData.goal}
                              onChange={(e) => handleChange("goal", e.target.value)}
                              className={inputClass("goal")}
                            >
                              <option value="">Fitness Goal</option>
                              <option value="Weight Loss">Weight Loss</option>
                              <option value="Muscle Gain">Muscle Gain</option>
                              <option value="General Fitness">General Fitness</option>
                            </select>
                          </div>
                          {errors.goal && <p className="text-red-500 text-xs mt-1">{errors.goal}</p>}
                        </div>
                        <div>
                          <div className="relative">
                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <select
                              data-testid="select-lead-time"
                              value={formData.preferredTime}
                              onChange={(e) => handleChange("preferredTime", e.target.value)}
                              className={inputClass("preferredTime")}
                            >
                              <option value="">Preferred Time</option>
                              <option value="Morning">Morning</option>
                              <option value="Evening">Evening</option>
                              <option value="Anytime">Anytime</option>
                            </select>
                          </div>
                          {errors.preferredTime && (
                            <p className="text-red-500 text-xs mt-1">{errors.preferredTime}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <div className="relative">
                          <Dumbbell className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                          <input
                            data-testid="text-lead-service"
                            type="text"
                            readOnly
                            value={serviceName}
                            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 bg-blue-50/50 text-gray-700 cursor-not-allowed"
                          />
                        </div>
                      </div>

                      {mutation.isError && (
                        <p className="text-red-500 text-sm text-center">
                          Something went wrong. Please try again.
                        </p>
                      )}

                      <Button
                        data-testid="button-submit-inquiry"
                        type="submit"
                        disabled={mutation.isPending}
                        className="w-full rounded-lg font-bold text-base py-3 bg-blue-500 hover:bg-blue-600 text-white border-blue-600"
                      >
                        {mutation.isPending ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin mr-2" />
                            Submitting...
                          </>
                        ) : (
                          "Submit Inquiry"
                        )}
                      </Button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
