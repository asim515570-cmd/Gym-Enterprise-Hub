import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  CreditCard,
  Clock,
  DollarSign,
  Shield,
  BarChart3,
  UserCheck,
  Dumbbell,
  Crown,
  Check,
  X,
  Search,
  Plus,
  Pencil,
  Trash2,
  Megaphone,
  Eye,
  ChevronDown,
  UserPlus,
  Phone,
  Mail,
  Target,
  ArrowUpDown,
  MessageSquare,
  Calendar,
  User,
  ShoppingBag,
  Package,
  Image,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

async function adminFetch(url: string, options?: RequestInit) {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    ...options,
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(data.message || "Request failed");
  }
  return res.json();
}

const tabs = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "users", label: "Users", icon: Users },
  { id: "admissions", label: "Admissions", icon: UserCheck },
  { id: "payments", label: "Payments", icon: DollarSign },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "trainers", label: "Trainers", icon: Dumbbell },
  { id: "memberships", label: "Memberships", icon: Crown },
  { id: "leads", label: "Inquiries", icon: UserPlus },
  { id: "messages", label: "Messages", icon: MessageSquare },
];

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
  return (
    <div data-testid={`stat-${label.toLowerCase().replace(/\s+/g, "-")}`} className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
        <div>
          <p className="text-sm text-gray-600">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </div>
    </div>
  );
}

function OverviewTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => adminFetch("/api/admin/stats"),
  });

  const { data: checkups } = useQuery({
    queryKey: ["admin", "checkups"],
    queryFn: () => adminFetch("/api/admin/checkups"),
  });

  const { data: allUsers } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => adminFetch("/api/admin/users"),
  });

  const updateCheckup = useMutation({
    mutationFn: ({ id, status, userId }: { id: number; status: string; userId: number }) =>
      adminFetch(`/api/admin/checkups/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, userId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast({ title: "Success", description: "Admission updated" });
    },
  });

  const pendingCheckups = (checkups || []).filter((c: any) => c.status === "pending").slice(0, 5);
  const usersMap = new Map((allUsers || []).map((u: any) => [u.id, u]));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Total Users" value={stats?.totalUsers || 0} color="bg-blue-500" />
        <StatCard icon={CreditCard} label="Active Memberships" value={stats?.activeMemberships || 0} color="bg-green-500" />
        <StatCard icon={Clock} label="Pending Admissions" value={stats?.pendingAdmissions || 0} color="bg-yellow-500" />
        <StatCard icon={DollarSign} label="Monthly Revenue" value="$0" color="bg-purple-500" />
      </div>

      <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Pending Admissions</h3>
        {pendingCheckups.length === 0 ? (
          <p className="text-gray-600">No pending admissions</p>
        ) : (
          <div className="space-y-3">
            {pendingCheckups.map((c: any) => {
              const user = usersMap.get(c.userId);
              return (
                <div key={c.id} data-testid={`pending-admission-${c.id}`} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{user?.name || `User #${c.userId}`}</p>
                    <p className="text-sm text-gray-600">BP: {c.bloodPressure || "N/A"} · HR: {c.heartRate || "N/A"} · BF: {c.bodyFat || "N/A"}%</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      data-testid={`approve-admission-${c.id}`}
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 text-white"
                      onClick={() => updateCheckup.mutate({ id: c.id, status: "approved", userId: c.userId })}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      data-testid={`reject-admission-${c.id}`}
                      size="sm"
                      variant="destructive"
                      onClick={() => updateCheckup.mutate({ id: c.id, status: "rejected", userId: c.userId })}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function UsersTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: users } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => adminFetch("/api/admin/users"),
  });

  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: () => adminFetch("/api/plans"),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      adminFetch(`/api/admin/users/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast({ title: "Success", description: "User updated" });
    },
  });

  const plansMap = new Map((plans || []).map((p: any) => [p.id, p]));

  const filtered = (users || []).filter((u: any) => {
    const matchesSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const matchesStatus = statusFilter === "all" || u.admissionStatus === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            data-testid="input-user-search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          data-testid="select-role-filter"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <select
          data-testid="select-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="incomplete">Incomplete</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="table-users">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Email</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Role</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Admission</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Membership</th>
                <th className="text-left p-4 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u: any) => {
                const plan = plansMap.get(u.membershipPlanId);
                return (
                  <tr key={u.id} data-testid={`row-user-${u.id}`} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="p-4 text-sm font-medium text-gray-900">{u.name}</td>
                    <td className="p-4 text-sm text-gray-600">{u.email}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${u.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                        {u.role || "user"}
                      </span>
                    </td>
                    <td className="p-4">
                      <StatusBadge status={u.admissionStatus || "incomplete"} />
                    </td>
                    <td className="p-4 text-sm text-gray-600">{plan?.name || "None"}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <select
                          data-testid={`select-role-${u.id}`}
                          value={u.role || "user"}
                          onChange={(e) => updateUser.mutate({ id: u.id, data: { role: e.target.value } })}
                          className="border border-gray-200 rounded px-2 py-1 text-xs bg-white"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="p-6 text-center text-gray-500">No users found</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    incomplete: "bg-gray-100 text-gray-700",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${colors[status] || colors.incomplete}`}>
      {status}
    </span>
  );
}

function AdmissionsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: checkups } = useQuery({
    queryKey: ["admin", "checkups"],
    queryFn: () => adminFetch("/api/admin/checkups"),
  });

  const { data: allUsers } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: () => adminFetch("/api/admin/users"),
  });

  const updateCheckup = useMutation({
    mutationFn: ({ id, status, userId }: { id: number; status: string; userId: number }) =>
      adminFetch(`/api/admin/checkups/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, userId }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast({ title: "Success", description: "Admission updated" });
    },
  });

  const usersMap = new Map((allUsers || []).map((u: any) => [u.id, u]));

  return (
    <div className="space-y-4">
      {(!checkups || checkups.length === 0) ? (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
          <p className="text-gray-500">No admission applications found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {checkups.map((c: any) => {
            const user = usersMap.get(c.userId);
            return (
              <div key={c.id} data-testid={`admission-card-${c.id}`} className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h4 className="font-bold text-gray-900">{user?.name || `User #${c.userId}`}</h4>
                      <StatusBadge status={c.status || "pending"} />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Blood Pressure</span>
                        <p className="font-medium text-gray-900">{c.bloodPressure || "N/A"}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Heart Rate</span>
                        <p className="font-medium text-gray-900">{c.heartRate ? `${c.heartRate} bpm` : "N/A"}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Body Fat %</span>
                        <p className="font-medium text-gray-900">{c.bodyFat ? `${c.bodyFat}%` : "N/A"}</p>
                      </div>
                      <div>
                        <span className="text-gray-500">Medical Notes</span>
                        <p className="font-medium text-gray-900">{c.medicalNotes || "None"}</p>
                      </div>
                    </div>
                  </div>
                  {c.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        data-testid={`approve-checkup-${c.id}`}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={() => updateCheckup.mutate({ id: c.id, status: "approved", userId: c.userId })}
                      >
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button
                        data-testid={`reject-checkup-${c.id}`}
                        size="sm"
                        variant="destructive"
                        onClick={() => updateCheckup.mutate({ id: c.id, status: "rejected", userId: c.userId })}
                      >
                        <X className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function TrainersTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", role: "", specialty: "", bio: "", image: "", experience: "", availability: "" });
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: trainers } = useQuery({
    queryKey: ["trainers"],
    queryFn: () => adminFetch("/api/trainers"),
  });

  const createTrainer = useMutation({
    mutationFn: (data: any) =>
      adminFetch("/api/admin/trainers", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      toast({ title: "Success", description: "Trainer added" });
      resetForm();
    },
  });

  const updateTrainer = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      adminFetch(`/api/admin/trainers/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      toast({ title: "Success", description: "Trainer updated" });
      resetForm();
    },
  });

  const deleteTrainer = useMutation({
    mutationFn: (id: number) =>
      adminFetch(`/api/admin/trainers/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trainers"] });
      toast({ title: "Success", description: "Trainer deleted" });
      setDeleteConfirm(null);
    },
  });

  function resetForm() {
    setForm({ name: "", role: "", specialty: "", bio: "", image: "", experience: "", availability: "" });
    setShowForm(false);
    setEditingId(null);
  }

  function startEdit(trainer: any) {
    setForm({
      name: trainer.name,
      role: trainer.role,
      specialty: trainer.specialty || "",
      bio: trainer.bio,
      image: trainer.image,
      experience: trainer.experience || "",
      availability: trainer.availability || "",
    });
    setEditingId(trainer.id);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.role || !form.bio || !form.image) {
      toast({ title: "Error", description: "Name, role, bio, and image are required", variant: "destructive" });
      return;
    }
    const payload = { ...form, specialty: form.specialty || form.role };
    if (editingId) {
      updateTrainer.mutate({ id: editingId, data: payload });
    } else {
      createTrainer.mutate(payload);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-gray-900">Trainers ({trainers?.length || 0})</h3>
        <Button
          data-testid="button-add-trainer"
          onClick={() => { resetForm(); setShowForm(true); }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Trainer
        </Button>
      </div>

      {showForm && (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
          <h4 className="font-bold text-gray-900 mb-4">{editingId ? "Edit Trainer" : "Add New Trainer"}</h4>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input data-testid="input-trainer-name" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input data-testid="input-trainer-role" placeholder="Role / Specialization" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            <Input data-testid="input-trainer-image" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
            <Input data-testid="input-trainer-experience" placeholder="Experience" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
            <Input data-testid="input-trainer-availability" placeholder="Availability" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} />
            <Input data-testid="input-trainer-specialty" placeholder="Specialty" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} />
            <div className="md:col-span-2">
              <Textarea data-testid="input-trainer-bio" placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="md:col-span-2 flex gap-2">
              <Button data-testid="button-submit-trainer" type="submit">{editingId ? "Update" : "Add"} Trainer</Button>
              <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(trainers || []).map((t: any) => (
          <div key={t.id} data-testid={`trainer-card-${t.id}`} className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
            {t.image && (
              <img src={t.image} alt={t.name} className="w-full h-48 object-cover" />
            )}
            <div className="p-4 space-y-2">
              <h4 className="font-bold text-gray-900">{t.name}</h4>
              <p className="text-sm text-primary font-medium">{t.role}</p>
              <p className="text-sm text-gray-600 line-clamp-2">{t.bio}</p>
              {t.experience && <p className="text-xs text-gray-500">Experience: {t.experience}</p>}
              {t.availability && <p className="text-xs text-gray-500">Availability: {t.availability}</p>}
              <div className="flex gap-2 pt-2">
                <Button data-testid={`edit-trainer-${t.id}`} size="sm" variant="outline" onClick={() => startEdit(t)}>
                  <Pencil className="h-3 w-3 mr-1" /> Edit
                </Button>
                {deleteConfirm === t.id ? (
                  <div className="flex gap-1">
                    <Button data-testid={`confirm-delete-trainer-${t.id}`} size="sm" variant="destructive" onClick={() => deleteTrainer.mutate(t.id)}>
                      Confirm
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDeleteConfirm(null)}>
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button data-testid={`delete-trainer-${t.id}`} size="sm" variant="outline" className="text-red-500 hover:text-red-700" onClick={() => setDeleteConfirm(t.id)}>
                    <Trash2 className="h-3 w-3 mr-1" /> Delete
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MembershipsTab() {
  const { data: plans } = useQuery({
    queryKey: ["plans"],
    queryFn: () => adminFetch("/api/plans"),
  });

  return (
    <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full" data-testid="table-memberships">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="text-left p-4 text-sm font-semibold text-gray-600">Name</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-600">Price</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-600">Duration</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-600">Features</th>
              <th className="text-left p-4 text-sm font-semibold text-gray-600">Access Level</th>
            </tr>
          </thead>
          <tbody>
            {(plans || []).map((p: any) => (
              <tr key={p.id} data-testid={`row-plan-${p.id}`} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="p-4 text-sm font-medium text-gray-900">
                  <div className="flex items-center gap-2">
                    {p.name}
                    {p.popular && <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-xs font-medium">Popular</span>}
                  </div>
                </td>
                <td className="p-4 text-sm text-gray-900 font-semibold">${p.price}/mo</td>
                <td className="p-4 text-sm text-gray-600">{p.duration} month{p.duration > 1 ? "s" : ""}</td>
                <td className="p-4">
                  <div className="flex flex-wrap gap-1">
                    {(p.features || []).slice(0, 3).map((f: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs">{f}</span>
                    ))}
                    {(p.features || []).length > 3 && (
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full text-xs">+{p.features.length - 3} more</span>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    p.accessLevel === "premium" ? "bg-purple-100 text-purple-700" :
                    p.accessLevel === "standard" ? "bg-blue-100 text-blue-700" :
                    "bg-gray-100 text-gray-700"
                  }`}>
                    {p.accessLevel || "basic"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PaymentsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectNote, setRejectNote] = useState("");

  const { data: payments } = useQuery({
    queryKey: ["admin", "manual-payments"],
    queryFn: () => adminFetch("/api/admin/manual-payments"),
  });

  const updatePayment = useMutation({
    mutationFn: ({ id, status, adminNote }: { id: number; status: string; adminNote?: string }) =>
      adminFetch(`/api/admin/manual-payments/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, adminNote }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast({ title: "Success", description: "Payment updated" });
      setRejectingId(null);
      setRejectNote("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <div className="space-y-4">
      {(!payments || payments.length === 0) ? (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
          <p className="text-gray-500">No payment submissions yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {(payments || []).map((p: any) => (
            <div key={p.id} data-testid={`payment-card-${p.id}`} className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-gray-900">{p.userName}</h4>
                    <StatusBadge status={p.status || "pending"} />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 text-xs">Plan</span>
                      <p className="font-medium text-gray-900">{p.planName}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Amount</span>
                      <p className="font-medium text-gray-900">${p.amount}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Method</span>
                      <p className="font-medium text-gray-900">{p.method}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Transaction ID</span>
                      <p className="font-medium text-gray-900 break-all">{p.transactionId}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Date</span>
                      <p className="font-medium text-gray-900">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Email</span>
                      <p className="font-medium text-gray-900 break-all">{p.userEmail}</p>
                    </div>
                  </div>
                  {p.adminNote && (
                    <p className="text-xs text-red-600 mt-1">Note: {p.adminNote}</p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  {p.screenshotUrl && (
                    <Button
                      data-testid={`view-screenshot-${p.id}`}
                      size="sm"
                      variant="outline"
                      onClick={() => window.open(p.screenshotUrl, "_blank")}
                    >
                      <Eye className="h-4 w-4 mr-1" /> Screenshot
                    </Button>
                  )}
                  {p.status === "pending" && (
                    <>
                      <Button
                        data-testid={`approve-payment-${p.id}`}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white"
                        onClick={() => updatePayment.mutate({ id: p.id, status: "approved" })}
                        disabled={updatePayment.isPending}
                      >
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      {rejectingId === p.id ? (
                        <div className="space-y-2">
                          <Input
                            data-testid={`input-reject-note-${p.id}`}
                            placeholder="Rejection reason"
                            value={rejectNote}
                            onChange={(e) => setRejectNote(e.target.value)}
                            className="text-xs h-8"
                          />
                          <div className="flex gap-1">
                            <Button
                              data-testid={`confirm-reject-${p.id}`}
                              size="sm"
                              variant="destructive"
                              onClick={() => updatePayment.mutate({ id: p.id, status: "rejected", adminNote: rejectNote })}
                              disabled={updatePayment.isPending}
                            >
                              Confirm
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => { setRejectingId(null); setRejectNote(""); }}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          data-testid={`reject-payment-${p.id}`}
                          size="sm"
                          variant="destructive"
                          onClick={() => setRejectingId(p.id)}
                        >
                          <X className="h-4 w-4 mr-1" /> Reject
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LeadsTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: leads } = useQuery({
    queryKey: ["admin", "leads"],
    queryFn: () => adminFetch("/api/admin/leads"),
  });

  const updateLead = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminFetch(`/api/admin/leads/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
      toast({ title: "Success", description: "Lead status updated" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteLead = useMutation({
    mutationFn: (id: number) =>
      adminFetch(`/api/admin/leads/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "leads"] });
      toast({ title: "Success", description: "Lead deleted" });
      setDeleteConfirm(null);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    contacted: "bg-yellow-100 text-yellow-700",
    converted: "bg-green-100 text-green-700",
    closed: "bg-gray-100 text-gray-700",
  };

  const filtered = (leads || [])
    .filter((l: any) => {
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;
      const matchesSearch = !searchQuery ||
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.phone.includes(searchQuery);
      return matchesStatus && matchesSearch;
    })
    .sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            data-testid="input-lead-search"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          data-testid="select-lead-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="converted">Converted</option>
          <option value="closed">Closed</option>
        </select>
        <Button
          data-testid="button-sort-leads"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setSortOrder(sortOrder === "newest" ? "oldest" : "newest")}
        >
          <ArrowUpDown className="h-4 w-4" />
          {sortOrder === "newest" ? "Newest First" : "Oldest First"}
        </Button>
        <span className="text-sm text-gray-500">{filtered.length} lead{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
          <UserPlus className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No leads found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((lead: any) => (
            <div key={lead.id} data-testid={`lead-card-${lead.id}`} className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <h4 className="font-bold text-gray-900">{lead.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[lead.status] || statusColors.new}`}>
                      {lead.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-gray-400" />
                      <div>
                        <span className="text-gray-500 text-xs block">Phone</span>
                        <p className="font-medium text-gray-900">{lead.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-gray-400" />
                      <div>
                        <span className="text-gray-500 text-xs block">Email</span>
                        <p className="font-medium text-gray-900 break-all">{lead.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Target className="h-3.5 w-3.5 text-gray-400" />
                      <div>
                        <span className="text-gray-500 text-xs block">Goal</span>
                        <p className="font-medium text-gray-900">{lead.goal}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dumbbell className="h-3.5 w-3.5 text-gray-400" />
                      <div>
                        <span className="text-gray-500 text-xs block">Service</span>
                        <p className="font-medium text-gray-900">{lead.service}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>Age: {lead.age}</span>
                    <span>Weight: {lead.weight} kg</span>
                    <span>Preferred: {lead.preferredTime}</span>
                    <span>Submitted: {new Date(lead.createdAt).toLocaleDateString()} {new Date(lead.createdAt).toLocaleTimeString()}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 min-w-[140px]">
                  <select
                    data-testid={`select-lead-status-${lead.id}`}
                    value={lead.status}
                    onChange={(e) => updateLead.mutate({ id: lead.id, status: e.target.value })}
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white w-full"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="converted">Converted</option>
                    <option value="closed">Closed</option>
                  </select>
                  {deleteConfirm === lead.id ? (
                    <div className="flex gap-1">
                      <Button
                        data-testid={`confirm-delete-lead-${lead.id}`}
                        size="sm"
                        variant="destructive"
                        className="flex-1"
                        onClick={() => deleteLead.mutate(lead.id)}
                        disabled={deleteLead.isPending}
                      >
                        Confirm
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1" onClick={() => setDeleteConfirm(null)}>
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      data-testid={`delete-lead-${lead.id}`}
                      size="sm"
                      variant="outline"
                      className="text-red-500 hover:text-red-700 w-full"
                      onClick={() => setDeleteConfirm(lead.id)}
                    >
                      <Trash2 className="h-3 w-3 mr-1" /> Delete
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MessagesTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: messages } = useQuery({
    queryKey: ["admin", "messages"],
    queryFn: () => adminFetch("/api/admin/messages"),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminFetch(`/api/admin/messages/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      toast({ title: "Success", description: "Message status updated" });
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMessage = useMutation({
    mutationFn: (id: number) =>
      adminFetch(`/api/admin/messages/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
      toast({ title: "Success", description: "Message deleted" });
      setDeleteConfirm(null);
      if (selectedMessage) setSelectedMessage(null);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const viewMessage = useMutation({
    mutationFn: (id: number) => adminFetch(`/api/admin/messages/${id}`),
    onSuccess: (data) => {
      setSelectedMessage(data);
      queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
    },
  });

  const statusColors: Record<string, string> = {
    new: "bg-blue-100 text-blue-700",
    read: "bg-yellow-100 text-yellow-700",
    replied: "bg-green-100 text-green-700",
  };

  const filtered = (messages || [])
    .filter((m: any) => {
      const matchesStatus = statusFilter === "all" || m.status === statusFilter;
      const matchesSearch = !searchQuery ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.phone && m.phone.includes(searchQuery));
      return matchesStatus && matchesSearch;
    })
    .sort((a: any, b: any) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

  const newCount = (messages || []).filter((m: any) => m.status === "new").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            data-testid="input-message-search"
            placeholder="Search by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          data-testid="select-message-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
        </select>
        <Button
          data-testid="button-sort-messages"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setSortOrder(sortOrder === "newest" ? "oldest" : "newest")}
        >
          <ArrowUpDown className="h-4 w-4" />
          {sortOrder === "newest" ? "Newest First" : "Oldest First"}
        </Button>
        <span className="text-sm text-gray-500">
          {filtered.length} message{filtered.length !== 1 ? "s" : ""}
          {newCount > 0 && <span className="ml-1 text-blue-600 font-medium">({newCount} new)</span>}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
          <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No messages found</p>
        </div>
      ) : (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="table-messages">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Name</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Email</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Phone</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Subject</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Date</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Status</th>
                  <th className="text-left p-4 text-sm font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((msg: any) => (
                  <tr
                    key={msg.id}
                    data-testid={`row-message-${msg.id}`}
                    className={`border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer ${msg.status === "new" ? "bg-blue-50/30" : ""}`}
                    onClick={() => viewMessage.mutate(msg.id)}
                  >
                    <td className="p-4 text-sm font-medium text-gray-900">{msg.name}</td>
                    <td className="p-4 text-sm text-gray-600">{msg.email}</td>
                    <td className="p-4 text-sm text-gray-600">{msg.phone || "-"}</td>
                    <td className="p-4 text-sm text-gray-600 max-w-[150px] truncate">{msg.subject || "-"}</td>
                    <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString()}{" "}
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[msg.status] || statusColors.new}`}>
                        {msg.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <select
                          data-testid={`select-message-status-${msg.id}`}
                          value={msg.status}
                          onChange={(e) => updateStatus.mutate({ id: msg.id, status: e.target.value })}
                          className="border border-gray-200 rounded px-2 py-1 text-xs bg-white"
                        >
                          <option value="new">New</option>
                          <option value="read">Read</option>
                          <option value="replied">Replied</option>
                        </select>
                        {deleteConfirm === msg.id ? (
                          <div className="flex gap-1">
                            <Button
                              data-testid={`confirm-delete-message-${msg.id}`}
                              size="sm"
                              variant="destructive"
                              onClick={() => deleteMessage.mutate(msg.id)}
                              disabled={deleteMessage.isPending}
                            >
                              Yes
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => setDeleteConfirm(null)}>
                              No
                            </Button>
                          </div>
                        ) : (
                          <Button
                            data-testid={`delete-message-${msg.id}`}
                            size="sm"
                            variant="outline"
                            className="text-red-500 hover:text-red-700"
                            onClick={() => setDeleteConfirm(msg.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={!!selectedMessage} onOpenChange={(open) => !open && setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Message Details
            </DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Name</p>
                    <p className="font-medium text-gray-900" data-testid="text-message-name">{selectedMessage.name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="font-medium text-gray-900 break-all" data-testid="text-message-email">{selectedMessage.email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Phone className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="font-medium text-gray-900" data-testid="text-message-phone">{selectedMessage.phone || "Not provided"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500">Date</p>
                    <p className="font-medium text-gray-900" data-testid="text-message-date">
                      {new Date(selectedMessage.createdAt).toLocaleDateString()}{" "}
                      {new Date(selectedMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              </div>

              {selectedMessage.subject && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Subject</p>
                  <p className="font-medium text-gray-900" data-testid="text-message-subject">{selectedMessage.subject}</p>
                </div>
              )}

              <div>
                <p className="text-xs text-gray-500 mb-1">Message</p>
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                  <p className="text-gray-900 whitespace-pre-wrap" data-testid="text-message-body">{selectedMessage.message}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedMessage.status] || statusColors.new}`}>
                    {selectedMessage.status}
                  </span>
                </div>
                <div className="flex gap-2">
                  {selectedMessage.status !== "read" && (
                    <Button
                      data-testid="button-mark-read"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateStatus.mutate({ id: selectedMessage.id, status: "read" });
                        setSelectedMessage({ ...selectedMessage, status: "read" });
                      }}
                    >
                      <Eye className="h-3 w-3 mr-1" /> Mark as Read
                    </Button>
                  )}
                  {selectedMessage.status !== "replied" && (
                    <Button
                      data-testid="button-mark-replied"
                      size="sm"
                      className="bg-green-500 hover:bg-green-600 text-white"
                      onClick={() => {
                        updateStatus.mutate({ id: selectedMessage.id, status: "replied" });
                        setSelectedMessage({ ...selectedMessage, status: "replied" });
                      }}
                    >
                      <Check className="h-3 w-3 mr-1" /> Mark as Replied
                    </Button>
                  )}
                  <Button
                    data-testid="button-delete-from-modal"
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteMessage.mutate(selectedMessage.id)}
                    disabled={deleteMessage.isPending}
                  >
                    <Trash2 className="h-3 w-3 mr-1" /> Delete
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function OrdersTab() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [rejectNote, setRejectNote] = useState("");

  const { data: orders } = useQuery({
    queryKey: ["admin", "shop-orders"],
    queryFn: () => adminFetch("/api/admin/shop-orders"),
  });

  const updateOrder = useMutation({
    mutationFn: ({ id, status, adminNote }: { id: number; status: string; adminNote?: string }) =>
      adminFetch(`/api/admin/shop-orders/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, adminNote }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "shop-orders"] });
      toast({ title: "Success", description: "Order updated" });
      setSelectedOrder(null);
      setRejectNote("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  const filtered = (orders || [])
    .filter((o: any) => {
      const matchesStatus = statusFilter === "all" || o.status === statusFilter;
      const matchesSearch = !searchQuery ||
        o.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.userEmail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.transactionId?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            data-testid="input-order-search"
            placeholder="Search by name, email, or transaction ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          data-testid="select-order-status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <span className="text-sm text-gray-500">
          {filtered.length} order{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white shadow-lg rounded-xl border border-gray-100 p-8 text-center">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order: any) => {
            let parsedProducts: any[] = [];
            try { parsedProducts = JSON.parse(order.products); } catch {}
            return (
              <div key={order.id} data-testid={`order-card-${order.id}`} className="bg-white shadow-lg rounded-xl border border-gray-100 p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-bold text-gray-900">Order #{order.id}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || statusColors.pending}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{order.userName} ({order.userEmail})</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-gray-900">${parseFloat(order.totalAmount).toFixed(2)}</p>
                    <p className="text-sm text-gray-500">{order.paymentMethod}</p>
                    <p className="text-xs text-gray-500">TxID: {order.transactionId}</p>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <p className="text-xs font-semibold text-gray-500 mb-2">Products</p>
                  <div className="space-y-1">
                    {parsedProducts.map((p: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-gray-700">{p.name} x{p.quantity}</span>
                        <span className="font-medium text-gray-900">${(p.price * p.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {order.screenshotUrl && (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1">
                          <Image className="h-3 w-3" /> View Screenshot
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-lg">
                        <DialogHeader>
                          <DialogTitle>Payment Screenshot</DialogTitle>
                        </DialogHeader>
                        <img
                          src={order.screenshotUrl}
                          alt="Payment screenshot"
                          className="w-full rounded-lg"
                        />
                      </DialogContent>
                    </Dialog>
                  )}

                  {order.status === "pending" && (
                    <>
                      <Button
                        data-testid={`approve-order-${order.id}`}
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white gap-1"
                        onClick={() => updateOrder.mutate({ id: order.id, status: "approved" })}
                        disabled={updateOrder.isPending}
                      >
                        <Check className="h-3 w-3" /> Approve
                      </Button>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            data-testid={`reject-order-${order.id}`}
                            size="sm"
                            variant="destructive"
                            className="gap-1"
                          >
                            <X className="h-3 w-3" /> Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Order #{order.id}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Textarea
                              placeholder="Reason for rejection (optional)"
                              value={rejectNote}
                              onChange={(e) => setRejectNote(e.target.value)}
                              rows={3}
                            />
                            <Button
                              variant="destructive"
                              className="w-full"
                              onClick={() => updateOrder.mutate({ id: order.id, status: "rejected", adminNote: rejectNote })}
                              disabled={updateOrder.isPending}
                            >
                              Confirm Rejection
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function BroadcastDialog() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const broadcast = useMutation({
    mutationFn: () =>
      adminFetch("/api/admin/notifications/broadcast", {
        method: "POST",
        body: JSON.stringify({ title, message }),
      }),
    onSuccess: (data) => {
      toast({ title: "Broadcast Sent", description: `Notification sent to ${data.count} users` });
      setTitle("");
      setMessage("");
      setOpen(false);
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-broadcast" variant="outline" className="gap-2">
          <Megaphone className="h-4 w-4" /> Send Announcement
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Announcement</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            data-testid="input-broadcast-title"
            placeholder="Announcement Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Textarea
            data-testid="input-broadcast-message"
            placeholder="Announcement Message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
          />
          <Button
            data-testid="button-send-broadcast"
            className="w-full"
            onClick={() => broadcast.mutate()}
            disabled={!title || !message || broadcast.isPending}
          >
            {broadcast.isPending ? "Sending..." : "Send to All Users"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Admin() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      setLocation("/dashboard");
    }
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  const tabContent: Record<string, JSX.Element> = {
    overview: <OverviewTab />,
    users: <UsersTab />,
    admissions: <AdmissionsTab />,
    payments: <PaymentsTab />,
    orders: <OrdersTab />,
    trainers: <TrainersTab />,
    memberships: <MembershipsTab />,
    leads: <LeadsTab />,
    messages: <MessagesTab />,
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12" data-testid="admin-dashboard">
      <div className="container mx-auto px-4">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium flex items-center gap-1">
              <Shield className="h-3 w-3" /> Admin
            </span>
          </div>
          <BroadcastDialog />
        </div>

        <div className="flex gap-1 mb-8 bg-white rounded-xl border border-gray-100 p-1 shadow-sm overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                data-testid={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {tabContent[activeTab]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
