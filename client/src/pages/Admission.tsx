import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Heart, Activity, Percent, ClipboardList, CheckCircle, Clock, XCircle, ArrowRight, ArrowLeft } from "lucide-react";

const steps = [
  { label: "Blood Pressure", icon: Heart },
  { label: "Heart Rate", icon: Activity },
  { label: "Body Fat", icon: Percent },
  { label: "Medical Questionnaire", icon: ClipboardList },
];

export default function Admission() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [bloodPressure, setBloodPressure] = useState("");
  const [heartRate, setHeartRate] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [medicalNotes, setMedicalNotes] = useState("");
  const [medicalConfirmed, setMedicalConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [checkupStatus, setCheckupStatus] = useState<string | null>(null);
  const [checkupLoading, setCheckupLoading] = useState(true);

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    if (user) {
      fetch("/api/checkups/mine", { credentials: "include" })
        .then((r) => r.json())
        .then((data) => {
          if (data && data.status) {
            setCheckupStatus(data.status);
            if (data.status === "approved") {
              setLocation("/dashboard");
            }
          }
          setCheckupLoading(false);
        })
        .catch(() => setCheckupLoading(false));
    }
  }, [user, setLocation]);

  const handleSubmit = async () => {
    if (!medicalConfirmed) {
      toast({ title: "Confirmation Required", description: "Please confirm your medical information is accurate.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          bloodPressure,
          heartRate: parseInt(heartRate),
          bodyFat: parseFloat(bodyFat),
          medicalFormCompleted: true,
          medicalNotes,
        }),
      });
      if (!res.ok) throw new Error("Submission failed");
      setCheckupStatus("pending");
      toast({ title: "Assessment Submitted", description: "Your physical assessment is under review." });
    } catch {
      toast({ title: "Error", description: "Failed to submit assessment. Please try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResubmit = () => {
    setCheckupStatus(null);
    setCurrentStep(1);
    setBloodPressure("");
    setHeartRate("");
    setBodyFat("");
    setMedicalNotes("");
    setMedicalConfirmed(false);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return bloodPressure.trim().length > 0;
      case 2: return heartRate.trim().length > 0 && parseInt(heartRate) > 0;
      case 3: return bodyFat.trim().length > 0 && parseFloat(bodyFat) > 0;
      case 4: return medicalConfirmed;
      default: return false;
    }
  };

  if (isLoading || checkupLoading) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50" data-testid="admission-loading">
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <div className="h-8 w-64 animate-pulse bg-gray-200 rounded mb-4 mx-auto" />
          <div className="h-4 w-48 animate-pulse bg-gray-200 rounded mx-auto" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (checkupStatus === "pending") {
    return (
      <div className="pt-20 min-h-screen bg-gray-50" data-testid="admission-pending">
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Clock className="h-8 w-8 text-amber-600" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3" data-testid="text-pending-title">Admission Pending</h2>
            <p className="text-gray-600 max-w-md mx-auto" data-testid="text-pending-message">
              Your physical assessment is under review. An admin will approve your access shortly.
            </p>
          </motion.div>
        </div>
      </div>
    );
  }

  if (checkupStatus === "rejected") {
    return (
      <div className="pt-20 min-h-screen bg-gray-50" data-testid="admission-rejected">
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-3" data-testid="text-rejected-title">Assessment Rejected</h2>
            <p className="text-gray-600 max-w-md mx-auto mb-6" data-testid="text-rejected-message">
              Your physical assessment was not approved. Please resubmit with updated information.
            </p>
            <Button onClick={handleResubmit} className="rounded-lg" data-testid="button-resubmit">
              Resubmit Assessment
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50" data-testid="admission-page">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-heading font-bold text-gray-900 mb-2" data-testid="text-admission-title">Physical Assessment</h1>
            <p className="text-gray-600">Complete all 4 checkups to activate your membership</p>
          </div>

          <div className="flex items-center justify-between mb-10 px-4" data-testid="progress-indicator">
            {steps.map((step, idx) => {
              const StepIcon = step.icon;
              const stepNum = idx + 1;
              const isActive = stepNum === currentStep;
              const isCompleted = stepNum < currentStep;
              return (
                <div key={idx} className="flex flex-col items-center relative flex-1">
                  {idx < steps.length - 1 && (
                    <div className={`absolute top-5 left-1/2 w-full h-0.5 ${isCompleted ? "bg-primary" : "bg-gray-200"}`} />
                  )}
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center z-10 transition-all ${isCompleted ? "bg-primary text-white" : isActive ? "bg-primary text-white ring-4 ring-primary/20" : "bg-gray-200 text-gray-500"}`}>
                    {isCompleted ? <CheckCircle className="h-5 w-5" /> : <StepIcon className="h-5 w-5" />}
                  </div>
                  <span className={`text-xs mt-2 text-center font-medium ${isActive ? "text-primary" : "text-gray-500"}`}>{step.label}</span>
                </div>
              );
            })}
          </div>

          <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <Heart className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-heading font-bold text-gray-900">Blood Pressure</h3>
                      <p className="text-sm text-gray-500">Enter your blood pressure reading</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bloodPressure" className="text-gray-900 font-bold text-xs tracking-wider">Blood Pressure (e.g., 120/80)</Label>
                    <Input
                      id="bloodPressure"
                      data-testid="input-blood-pressure"
                      placeholder="120/80"
                      value={bloodPressure}
                      onChange={(e) => setBloodPressure(e.target.value)}
                      className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg"
                    />
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Activity className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-heading font-bold text-gray-900">Heart Rate</h3>
                      <p className="text-sm text-gray-500">Enter your resting heart rate</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="heartRate" className="text-gray-900 font-bold text-xs tracking-wider">Heart Rate (bpm)</Label>
                    <Input
                      id="heartRate"
                      data-testid="input-heart-rate"
                      type="number"
                      placeholder="72"
                      value={heartRate}
                      onChange={(e) => setHeartRate(e.target.value)}
                      className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg"
                    />
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <Percent className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-heading font-bold text-gray-900">Body Fat Percentage</h3>
                      <p className="text-sm text-gray-500">Enter your body fat percentage</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bodyFat" className="text-gray-900 font-bold text-xs tracking-wider">Body Fat (%)</Label>
                    <Input
                      id="bodyFat"
                      data-testid="input-body-fat"
                      type="number"
                      placeholder="18"
                      value={bodyFat}
                      onChange={(e) => setBodyFat(e.target.value)}
                      className="bg-gray-50 border-gray-200 text-gray-900 h-12 rounded-lg"
                    />
                  </div>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <ClipboardList className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-heading font-bold text-gray-900">Medical Questionnaire</h3>
                      <p className="text-sm text-gray-500">Provide any relevant medical information</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="medicalNotes" className="text-gray-900 font-bold text-xs tracking-wider">Medical Notes</Label>
                    <textarea
                      id="medicalNotes"
                      data-testid="input-medical-notes"
                      placeholder="List any medical conditions, allergies, injuries, or medications..."
                      value={medicalNotes}
                      onChange={(e) => setMedicalNotes(e.target.value)}
                      rows={5}
                      className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <div className="flex items-center space-x-3 pt-2">
                    <Checkbox
                      id="medicalConfirm"
                      data-testid="checkbox-medical-confirm"
                      checked={medicalConfirmed}
                      onCheckedChange={(v) => setMedicalConfirmed(v === true)}
                    />
                    <Label htmlFor="medicalConfirm" className="text-gray-700 text-sm cursor-pointer">
                      I confirm my medical information is accurate
                    </Label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
              <Button
                variant="outline"
                onClick={() => setCurrentStep((s) => s - 1)}
                disabled={currentStep === 1}
                className="rounded-lg gap-2"
                data-testid="button-prev-step"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>

              {currentStep < 4 ? (
                <Button
                  onClick={() => setCurrentStep((s) => s + 1)}
                  disabled={!canProceed()}
                  className="rounded-lg gap-2"
                  data-testid="button-next-step"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!canProceed() || submitting}
                  className="rounded-lg gap-2"
                  data-testid="button-submit-assessment"
                >
                  {submitting ? "Submitting..." : "Submit Assessment"}
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
