import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import {
  Scale, Activity, CreditCard, ShieldCheck, LogOut, Bell, Bot,
  Calendar, Users, ShoppingBag, AlertCircle, TrendingUp, ChevronRight, User,
  Clock, XCircle, Package, CheckCircle2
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

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1 } }),
};

export default function Dashboard() {
  const { user, isLoading, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newWeight, setNewWeight] = useState("");
  const [newHeight, setNewHeight] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileData, setProfileData] = useState({ fitnessGoal: "", emergencyContact: "" });

  useEffect(() => {
    if (!isLoading && !user) {
      setLocation("/login");
    }
  }, [user, isLoading, setLocation]);

  useEffect(() => {
    if (user) {
      setProfileData({
        fitnessGoal: user.fitnessGoal || "",
        emergencyContact: user.emergencyContact || "",
      });
    }
  }, [user]);

  const { data: weightHistory = [] } = useQuery({
    queryKey: ["weight-history"],
    queryFn: () => apiFetch("/api/user/weight-history"),
    enabled: !!user && user.admissionStatus === "approved",
  });

  const { data: activeSub } = useQuery({
    queryKey: ["active-subscription"],
    queryFn: () => apiFetch("/api/subscriptions/active"),
    enabled: !!user && user.admissionStatus === "approved",
  });

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiFetch("/api/notifications"),
    enabled: !!user && user.admissionStatus === "approved",
  });

  const { data: plans = [] } = useQuery({
    queryKey: ["plans"],
    queryFn: () => apiFetch("/api/plans"),
    enabled: !!user && !!activeSub,
  });

  const { data: manualPayments } = useQuery({
    queryKey: ["manual-payments-mine"],
    queryFn: () => apiFetch("/api/manual-payments/mine"),
    enabled: !!user,
  });

  const { data: shopOrders = [] } = useQuery({
    queryKey: ["shop-orders-mine"],
    queryFn: () => apiFetch("/api/shop-orders/mine"),
    enabled: !!user,
  });

  const weightMutation = useMutation({
    mutationFn: ({ weight, height }: { weight: string; height?: string }) => {
      const body: any = { weight: parseFloat(weight) };
      const h = height || (user?.height ? String(user.height) : undefined);
      if (h) body.height = parseFloat(h);
      return apiFetch("/api/user/profile", { method: "PUT", body: JSON.stringify(body) });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      queryClient.invalidateQueries({ queryKey: ["weight-history"] });
      setNewWeight("");
      setNewHeight("");
      toast({ title: "Weight Updated", description: "Your weight and BMI have been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update weight.", variant: "destructive" });
    },
  });

  const profileMutation = useMutation({
    mutationFn: (data: { fitnessGoal: string; emergencyContact: string }) => apiFetch("/api/user/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
    onSuccess: (data) => {
      queryClient.setQueryData(["auth"], data);
      setEditingProfile(false);
      toast({ title: "Profile Updated", description: "Your profile has been updated." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update profile.", variant: "destructive" });
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/api/notifications/${id}/read`, { method: "PUT" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="h-10 w-64 animate-pulse bg-gray-200 rounded-lg mb-8" />
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 animate-pulse bg-gray-200 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const isApproved = user.admissionStatus === "approved";
  const currentDate = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const unreadCount = (notifications || []).filter((n: any) => !n.read).length;

  const pendingPayment = (manualPayments || []).find((p: any) => p.status === "pending");
  const recentRejected = (manualPayments || []).find((p: any) => p.status === "rejected");

  const activePlan = activeSub && (plans || []).length > 0 ? (plans || []).find((p: any) => p.id === activeSub.planId) : null;
  const daysRemaining = activeSub?.endDate ? Math.max(0, Math.ceil((new Date(activeSub.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : 0;

  const last10Weights = ((weightHistory || []) as any[]).slice(-10);
  const weightValues = last10Weights.map((w: any) => parseFloat(w.weight));
  const maxWeight = weightValues.length > 0 ? Math.max(...weightValues) : 100;
  const minWeight = weightValues.length > 0 ? Math.min(...weightValues) : 0;
  const weightRange = maxWeight - minWeight || 1;

  const getBmiColor = () => {
    if (!user.bmiCategory) return "text-gray-500";
    switch (user.bmiCategory) {
      case "Normal": return "text-green-600";
      case "Underweight": return "text-amber-600";
      case "Overweight": return "text-orange-600";
      case "Obese": return "text-red-600";
      default: return "text-gray-500";
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-gray-50" data-testid="dashboard-page">
      <div className="container mx-auto px-4 py-8">
        {!isApproved && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <Link href="/admission" className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 hover:bg-amber-100 transition-colors" data-testid="link-admission-banner">
                <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                <span className="text-amber-800 font-medium">Complete your physical assessment to activate your membership</span>
                <ChevronRight className="h-5 w-5 text-amber-600 ml-auto shrink-0" />
            </Link>
          </motion.div>
        )}

        {pendingPayment && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6" data-testid="card-payment-pending">
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <Clock className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-amber-800 font-bold text-sm">Payment Under Review</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 text-xs">
                  <div><span className="text-amber-600">Amount:</span> <span className="text-amber-900 font-semibold">${pendingPayment.amount}</span></div>
                  <div><span className="text-amber-600">Method:</span> <span className="text-amber-900 font-semibold">{pendingPayment.method}</span></div>
                  <div><span className="text-amber-600">Transaction:</span> <span className="text-amber-900 font-semibold">{pendingPayment.transactionId}</span></div>
                  <div><span className="text-amber-600">Submitted:</span> <span className="text-amber-900 font-semibold">{new Date(pendingPayment.createdAt).toLocaleDateString()}</span></div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {!pendingPayment && recentRejected && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6" data-testid="card-payment-rejected">
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-800 font-bold text-sm">Payment Rejected</p>
                {recentRejected.adminNote && (
                  <p className="text-red-600 text-xs mt-1">{recentRejected.adminNote}</p>
                )}
                <Link href="/pricing" className="text-xs text-red-700 underline mt-1 inline-block" data-testid="link-retry-payment">Try again</Link>
              </div>
            </div>
          </motion.div>
        )}

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900" data-testid="text-welcome">Welcome back, {user.name}</h1>
            <p className="text-gray-500 mt-1" data-testid="text-date">{currentDate}</p>
          </div>
          <Button variant="outline" className="gap-2 rounded-lg" onClick={() => logout()} data-testid="button-logout">
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>

        {isApproved && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <motion.div custom={0} variants={fadeIn} initial="hidden" animate="visible"
                className="bg-white shadow-lg rounded-xl border border-gray-100 p-5" data-testid="card-weight">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Scale className="h-5 w-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-500">Current Weight</span>
                </div>
                <p className="text-2xl font-heading font-bold text-gray-900">{user.weight ? `${user.weight} kg` : "—"}</p>
                {weightValues.length >= 2 && (
                  <p className={`text-xs mt-1 flex items-center gap-1 ${weightValues[weightValues.length - 1] <= weightValues[weightValues.length - 2] ? "text-green-600" : "text-red-500"}`}>
                    <TrendingUp className="h-3 w-3" />
                    {(weightValues[weightValues.length - 1] - weightValues[weightValues.length - 2]).toFixed(1)} kg
                  </p>
                )}
              </motion.div>

              <motion.div custom={1} variants={fadeIn} initial="hidden" animate="visible"
                className="bg-white shadow-lg rounded-xl border border-gray-100 p-5" data-testid="card-bmi">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Activity className="h-5 w-5 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-500">BMI Status</span>
                </div>
                <p className="text-2xl font-heading font-bold text-gray-900">{user.bmi || "—"}</p>
                <p className={`text-xs mt-1 font-semibold ${getBmiColor()}`}>{user.bmiCategory || "Not calculated"}</p>
              </motion.div>

              <motion.div custom={2} variants={fadeIn} initial="hidden" animate="visible"
                className="bg-white shadow-lg rounded-xl border border-gray-100 p-5" data-testid="card-membership">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-500">Membership</span>
                </div>
                <p className="text-2xl font-heading font-bold text-gray-900">{activeSub ? "Active" : "Inactive"}</p>
                {activeSub && <p className="text-xs mt-1 text-gray-500">{daysRemaining} days remaining</p>}
              </motion.div>

              <motion.div custom={3} variants={fadeIn} initial="hidden" animate="visible"
                className="bg-white shadow-lg rounded-xl border border-gray-100 p-5" data-testid="card-admission">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-500">Admission</span>
                </div>
                <p className="text-2xl font-heading font-bold text-gray-900">Approved</p>
                <p className="text-xs mt-1 text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" /> Verified
                </p>
              </motion.div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
              <div className="space-y-6">
                <motion.div custom={4} variants={fadeIn} initial="hidden" animate="visible"
                  className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-weight-chart">
                  <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">Weight Progress</h3>
                  {last10Weights.length > 0 ? (
                    <div className="flex items-end gap-2 h-40">
                      {last10Weights.map((w: any, idx: number) => {
                        const val = parseFloat(w.weight);
                        const height = ((val - minWeight) / weightRange) * 80 + 20;
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center gap-1">
                            <span className="text-xs text-gray-500 font-medium">{val}</span>
                            <div
                              className="w-full bg-primary/80 rounded-t-md transition-all hover:bg-primary"
                              style={{ height: `${height}%` }}
                              data-testid={`bar-weight-${idx}`}
                            />
                            <span className="text-[10px] text-gray-400">
                              {new Date(w.recordedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm text-center py-8">No weight records yet. Log your first weight below.</p>
                  )}
                </motion.div>

                <motion.div custom={5} variants={fadeIn} initial="hidden" animate="visible"
                  className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-update-weight">
                  <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">Update Weight & BMI</h3>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <Input
                        type="number"
                        placeholder="Weight (kg)"
                        value={newWeight}
                        onChange={(e) => setNewWeight(e.target.value)}
                        className="bg-gray-50 border-gray-200 text-gray-900 h-11 rounded-lg flex-1"
                        data-testid="input-new-weight"
                      />
                      <Input
                        type="number"
                        placeholder={user.height ? `Height (${user.height} cm)` : "Height (cm)"}
                        value={newHeight}
                        onChange={(e) => setNewHeight(e.target.value)}
                        className="bg-gray-50 border-gray-200 text-gray-900 h-11 rounded-lg flex-1"
                        data-testid="input-new-height"
                      />
                    </div>
                    {newWeight && (newHeight || user.height) && (() => {
                      const w = parseFloat(newWeight);
                      const h = parseFloat(newHeight || String(user.height)) / 100;
                      if (w > 0 && h > 0) {
                        const bmi = (w / (h * h)).toFixed(1);
                        const bmiVal = parseFloat(bmi);
                        const cat = bmiVal < 18.5 ? "Underweight" : bmiVal < 25 ? "Normal" : bmiVal < 30 ? "Overweight" : "Obese";
                        const color = cat === "Normal" ? "text-green-600" : cat === "Underweight" ? "text-amber-600" : cat === "Overweight" ? "text-orange-600" : "text-red-600";
                        return (
                          <div className="flex items-center gap-2 text-sm bg-gray-50 rounded-lg p-3">
                            <span className="text-gray-500">Calculated BMI:</span>
                            <span className="font-bold text-gray-900">{bmi}</span>
                            <span className={`font-bold ${color}`}>({cat})</span>
                          </div>
                        );
                      }
                      return null;
                    })()}
                    <Button
                      onClick={() => newWeight && weightMutation.mutate({ weight: newWeight, height: newHeight || undefined })}
                      disabled={!newWeight || weightMutation.isPending}
                      className="rounded-lg h-11 w-full"
                      data-testid="button-log-weight"
                    >
                      {weightMutation.isPending ? "Updating..." : "Update Weight & BMI"}
                    </Button>
                  </div>
                </motion.div>
              </div>

              <div className="space-y-6">
                <motion.div custom={4} variants={fadeIn} initial="hidden" animate="visible"
                  className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-membership-details">
                  <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">Membership</h3>
                  {activeSub ? (
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Plan</span>
                        <span className="text-gray-900 font-semibold">{activePlan?.name || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Expires</span>
                        <span className="text-gray-900 font-semibold">{new Date(activeSub.endDate).toLocaleDateString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-sm">Days Remaining</span>
                        <span className="text-primary font-bold">{daysRemaining}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-400 mb-3">No active membership</p>
                      <Link href="/pricing">
                          <Button variant="outline" className="rounded-lg" data-testid="link-pricing">View Plans</Button>
                      </Link>
                    </div>
                  )}
                </motion.div>

                <motion.div custom={5} variants={fadeIn} initial="hidden" animate="visible"
                  className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-notifications">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-heading font-bold text-gray-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <span className="bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full" data-testid="badge-unread">{unreadCount}</span>
                    )}
                  </div>
                  {(notifications || []).length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {(notifications || []).slice(0, 5).map((n: any) => (
                        <div
                          key={n.id}
                          onClick={() => !n.read && markReadMutation.mutate(n.id)}
                          className={`p-3 rounded-lg cursor-pointer transition-colors ${n.read ? "bg-gray-50" : "bg-blue-50 border border-blue-100"}`}
                          data-testid={`notification-${n.id}`}
                        >
                          <p className="text-sm font-semibold text-gray-900">{n.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm text-center py-4">No notifications</p>
                  )}
                </motion.div>

                <motion.div custom={6} variants={fadeIn} initial="hidden" animate="visible"
                  className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-quick-actions">
                  <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { href: "/ai-agent", icon: Bot, label: "AI Agent", color: "bg-violet-100 text-violet-600" },
                      { href: "/schedule", icon: Calendar, label: "Schedule", color: "bg-blue-100 text-blue-600" },
                      { href: "/trainers", icon: Users, label: "Trainers", color: "bg-green-100 text-green-600" },
                      { href: "/shop", icon: ShoppingBag, label: "Shop", color: "bg-orange-100 text-orange-600" },
                    ].map((action) => (
                      <Link key={action.href} href={action.href} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors" data-testid={`link-${action.label.toLowerCase().replace(" ", "-")}`}>
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${action.color}`}>
                            <action.icon className="h-4 w-4" />
                          </div>
                          <span className="text-sm font-medium text-gray-900">{action.label}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>

            {(shopOrders as any[]).length > 0 && (
              <motion.div custom={7} variants={fadeIn} initial="hidden" animate="visible"
                className="bg-white shadow-lg rounded-xl border border-gray-100 p-6 mb-8" data-testid="card-order-history">
                <h3 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" /> Order History
                </h3>
                <div className="space-y-3">
                  {(shopOrders as any[]).slice(0, 5).map((order: any) => {
                    let parsedProducts: any[] = [];
                    try { parsedProducts = JSON.parse(order.products); } catch {}
                    const statusColors: Record<string, string> = {
                      pending: "bg-yellow-100 text-yellow-700",
                      approved: "bg-green-100 text-green-700",
                      rejected: "bg-red-100 text-red-700",
                    };
                    return (
                      <div key={order.id} data-testid={`order-row-${order.id}`} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-gray-900">Order #{order.id}</span>
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[order.status] || statusColors.pending}`}>
                              {order.status}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {parsedProducts.map((p: any) => `${p.name} x${p.quantity}`).join(", ")}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(order.createdAt).toLocaleDateString()} via {order.paymentMethod}
                          </p>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-bold text-gray-900">${parseFloat(order.totalAmount).toFixed(2)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            <motion.div custom={7} variants={fadeIn} initial="hidden" animate="visible"
              className="bg-white shadow-lg rounded-xl border border-gray-100 p-6" data-testid="card-profile">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-heading font-bold text-gray-900">Profile</h3>
                <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setEditingProfile(!editingProfile)} data-testid="button-edit-profile">
                  {editingProfile ? "Cancel" : "Edit Profile"}
                </Button>
              </div>

              {editingProfile ? (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-900 font-bold text-xs tracking-wider">Fitness Goal</Label>
                      <select
                        value={profileData.fitnessGoal}
                        onChange={(e) => setProfileData({ ...profileData, fitnessGoal: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 h-11 rounded-lg px-3 text-sm"
                        data-testid="select-fitness-goal"
                      >
                        <option value="">Select Goal</option>
                        <option value="Weight Loss">Weight Loss</option>
                        <option value="Muscle Gain">Muscle Gain</option>
                        <option value="Maintain">Maintain</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-900 font-bold text-xs tracking-wider">Emergency Contact</Label>
                      <Input
                        value={profileData.emergencyContact}
                        onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
                        placeholder="Contact number or name"
                        className="bg-gray-50 border-gray-200 text-gray-900 h-11 rounded-lg"
                        data-testid="input-emergency-contact"
                      />
                    </div>
                  </div>
                  <Button
                    onClick={() => profileMutation.mutate(profileData)}
                    disabled={profileMutation.isPending}
                    className="rounded-lg"
                    data-testid="button-save-profile"
                  >
                    {profileMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              ) : (
                <div className="grid md:grid-cols-3 gap-6">
                  {[
                    { label: "Name", value: user.name },
                    { label: "Email", value: user.email },
                    { label: "Fitness Goal", value: user.fitnessGoal || "—" },
                    { label: "Height", value: user.height ? `${user.height} cm` : "—" },
                    { label: "Weight", value: user.weight ? `${user.weight} kg` : "—" },
                    { label: "BMI", value: user.bmi ? `${user.bmi} (${user.bmiCategory || ""})` : "—" },
                  ].map((item) => (
                    <div key={item.label}>
                      <p className="text-xs text-gray-500 font-medium mb-1">{item.label}</p>
                      <p className="text-gray-900 font-semibold" data-testid={`text-profile-${item.label.toLowerCase().replace(" ", "-")}`}>{item.value}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}

        {!isApproved && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid md:grid-cols-3 gap-6">
            <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <span className="text-sm text-gray-500">Your Account</span>
              </div>
              <p className="text-lg font-heading font-bold text-gray-900">{user.name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
            <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-amber-600" />
                </div>
                <span className="text-sm text-gray-500">Admission Status</span>
              </div>
              <p className="text-lg font-heading font-bold text-amber-600 capitalize">{user.admissionStatus || "Incomplete"}</p>
            </div>
            <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-gray-400" />
                </div>
                <span className="text-sm text-gray-500">Membership</span>
              </div>
              <p className="text-lg font-heading font-bold text-gray-400">Inactive</p>
              <p className="text-xs text-gray-400">Complete admission first</p>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
