import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@/hooks/use-upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CreditCard, Upload, CheckCircle, Clock, XCircle, AlertCircle
} from "lucide-react";

async function apiFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...options,
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

const paymentMethods = [
  { name: "EasyPaisa", number: "0300-1234567" },
  { name: "JazzCash", number: "0301-9876543" },
  { name: "SadaPay", number: "0302-5555555" },
];

export default function PaymentInstructions() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const params = new URLSearchParams(window.location.search);
  const planId = params.get("planId");
  const planName = params.get("planName");
  const price = params.get("price");

  const [transactionId, setTransactionId] = useState("");
  const [method, setMethod] = useState("");
  const [screenshotUrl, setScreenshotUrl] = useState("");
  const [screenshotName, setScreenshotName] = useState("");

  const { uploadFile, isUploading, progress } = useUpload({
    onSuccess: (response) => {
      setScreenshotUrl(response.objectPath);
      setScreenshotName(response.metadata.name);
      toast({ title: "Screenshot Uploaded", description: "Screenshot uploaded successfully" });
    },
    onError: (error) => {
      toast({ title: "Upload Failed", description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  const { data: myPayments } = useQuery({
    queryKey: ["manual-payments-mine"],
    queryFn: () => apiFetch("/api/manual-payments/mine"),
    enabled: !!user,
  });

  const pendingPayment = (myPayments || []).find((p: any) => p.status === "pending");
  const rejectedPayments = (myPayments || []).filter((p: any) => p.status === "rejected");

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch("/api/manual-payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Submission failed" }));
        throw new Error(err.message || "Submission failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Payment Submitted", description: "Payment submitted for review" });
      setLocation("/dashboard");
    },
    onError: (err: any) => {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid File", description: "Please upload an image file", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File Too Large", description: "Maximum file size is 5MB", variant: "destructive" });
      return;
    }

    await uploadFile(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transactionId || !method || !screenshotUrl) {
      toast({ title: "Missing Fields", description: "Please fill all required fields and upload screenshot", variant: "destructive" });
      return;
    }
    submitMutation.mutate({
      planId: Number(planId),
      amount: price,
      method,
      transactionId,
      screenshotUrl,
    });
  };

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) return null;

  if (!planId || !planName || !price) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16 text-center">
          <AlertCircle className="h-12 w-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No Plan Selected</h2>
          <p className="text-gray-500 mb-6">Please select a membership plan first.</p>
          <Button onClick={() => setLocation("/pricing")} data-testid="button-go-pricing">View Plans</Button>
        </div>
      </div>
    );
  }

  if (pendingPayment) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-16 max-w-lg">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 text-center">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Clock className="h-8 w-8 text-amber-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2" data-testid="text-pending-title">Payment Under Review</h2>
            <p className="text-gray-500 mb-6">Your payment is being reviewed by our team.</p>
            <div className="space-y-3 text-left bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Amount</span>
                <span className="text-gray-900 font-semibold" data-testid="text-pending-amount">${pendingPayment.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Method</span>
                <span className="text-gray-900 font-semibold" data-testid="text-pending-method">{pendingPayment.method}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Transaction ID</span>
                <span className="text-gray-900 font-semibold" data-testid="text-pending-txn">{pendingPayment.transactionId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Submitted</span>
                <span className="text-gray-900 font-semibold">{new Date(pendingPayment.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
            <Button variant="outline" className="mt-6 rounded-lg" onClick={() => setLocation("/dashboard")} data-testid="button-back-dashboard">
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50" data-testid="payment-instructions-page">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Payment</h1>
          <p className="text-gray-500">Send payment and upload proof for verification</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" /> Payment Details
            </h3>

            <div className="bg-primary/5 rounded-lg p-4 mb-4">
              <div className="flex justify-between mb-2">
                <span className="text-gray-500 text-sm">Plan</span>
                <span className="text-gray-900 font-bold" data-testid="text-plan-name">{decodeURIComponent(planName)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 text-sm">Amount</span>
                <span className="text-2xl font-bold text-primary" data-testid="text-plan-price">${price}</span>
              </div>
            </div>

            <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Send Payment To:</h4>
            <div className="space-y-3">
              {paymentMethods.map((pm) => (
                <div key={pm.name} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium text-sm">{pm.name}</span>
                  <span className="text-gray-900 font-bold text-sm font-mono" data-testid={`text-number-${pm.name.toLowerCase()}`}>{pm.number}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-3">Account Holder: <span className="font-bold">ELITE POWER GYM</span></p>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg">
              <p className="text-xs text-blue-700">
                After sending payment, upload screenshot for verification. Subscription will activate after admin approval.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Upload Payment Proof</h3>

            {rejectedPayments.length > 0 && (
              <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-lg">
                <div className="flex items-start gap-2">
                  <XCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm text-red-700 font-medium">Previous payment was rejected</p>
                    {rejectedPayments[0].adminNote && (
                      <p className="text-xs text-red-600 mt-1">{rejectedPayments[0].adminNote}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-gray-700 text-sm font-bold">Transaction ID *</Label>
                <Input
                  data-testid="input-transaction-id"
                  placeholder="Enter your transaction ID"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  required
                  className="bg-gray-50 border-gray-200 rounded-lg h-11"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 text-sm font-bold">Payment Method *</Label>
                <select
                  data-testid="select-payment-method"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  required
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg h-11 px-3 text-sm text-gray-900"
                >
                  <option value="">Select Method</option>
                  <option value="EasyPaisa">EasyPaisa</option>
                  <option value="JazzCash">JazzCash</option>
                  <option value="SadaPay">SadaPay</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label className="text-gray-700 text-sm font-bold">Payment Screenshot *</Label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    disabled={isUploading}
                    className="hidden"
                    id="screenshot-upload"
                    data-testid="input-screenshot"
                  />
                  <label
                    htmlFor="screenshot-upload"
                    className={`flex items-center justify-center gap-2 w-full h-24 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                      screenshotUrl
                        ? "border-green-300 bg-green-50"
                        : "border-gray-300 bg-gray-50 hover:border-primary hover:bg-primary/5"
                    }`}
                  >
                    {isUploading ? (
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-1" />
                        <span className="text-xs text-gray-500">Uploading... {progress}%</span>
                      </div>
                    ) : screenshotUrl ? (
                      <div className="text-center">
                        <CheckCircle className="h-6 w-6 text-green-500 mx-auto mb-1" />
                        <span className="text-xs text-green-700 font-medium">{screenshotName}</span>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Upload className="h-6 w-6 text-gray-400 mx-auto mb-1" />
                        <span className="text-xs text-gray-500">Click to upload (max 5MB, images only)</span>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              <Button
                data-testid="button-submit-payment"
                type="submit"
                className="w-full h-12 font-bold rounded-lg"
                disabled={submitMutation.isPending || !transactionId || !method || !screenshotUrl}
              >
                {submitMutation.isPending ? "Submitting..." : "Submit Payment for Review"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
