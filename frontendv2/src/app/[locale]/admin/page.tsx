"use client";

import { useState, useEffect, useCallback, useMemo, useId } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  Users, CreditCard, TrendingUp, DollarSign, Shield, Search,
  Edit, Trash2, UserPlus, X, MessageSquare, Send, Copy, Check,
  LayoutDashboard, BarChart2, Ticket, Wallet, ChevronLeft,
  ChevronRight, AlertCircle, Activity,
} from "lucide-react";
import { RootState } from "@/store/store";
import { adminAPI } from "@/services/api";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AdminUser {
  id: string;
  email: string;
  name?: string;
  walletAddress?: string;
  btcAddress?: string;
  ethAddress?: string;
  bnbAddress?: string;
  tronAddress?: string;
  companyName?: string;
  position?: string;
  location?: string;
  legalTradeName?: string;
  registeredAddress?: string;
  companyMobile?: string;
  taxNumber?: string;
  onboardingCompleted?: boolean;
  isAdmin: boolean;
  transactionCredits: number;
  status?: string;
  subscriptionStatus?: string;
  subscriptionTier?: string;
  createdAt: string;
  customerPayments?: number;
  creditPurchases?: number;
  totalVolume?: number;
  completedVolume?: number;
}

interface Analytics {
  totalUsers: number;
  totalPayments: number;
  activeUsers: number;
  totalCreditsIssued: number;
  totalRevenue: number;
  totalVolume: number;
  totalPendingVolume: number;
  totalCompletedVolume: number;
  totalExpiredVolume: number;
  recentActivity?: { newUsers: number; newPayments: number };
}

interface Ticket {
  id: string;
  ticketId?: string;
  email?: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  category?: string;
  createdAt: string;
  messages?: { id: string; message: string; isAdmin: boolean; createdAt: string }[];
}

type Section = "overview" | "analytics" | "users" | "tickets" | "walletTickets";

// ─── Constants ───────────────────────────────────────────────────────────────

const PRIMARY = "#fe4e00";
const CHART_COLORS = {
  completed: "#10b981",
  pending: "#f59e0b",
  expired: "#ef4444",
  users: "#6366f1",
  volume: PRIMARY,
};

const STATUS_BADGE: Record<string, string> = {
  ACTIVE: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20",
  INACTIVE: "bg-gray-500/15 text-gray-400 border border-gray-500/20",
  SUSPENDED: "bg-red-500/15 text-red-400 border border-red-500/20",
};

const TICKET_STATUS_BADGE: Record<string, string> = {
  OPEN: "bg-emerald-500/15 text-emerald-400",
  IN_PROGRESS: "bg-blue-500/15 text-blue-400",
  RESOLVED: "bg-violet-500/15 text-violet-400",
  CLOSED: "bg-gray-500/15 text-gray-400",
};

const PRIORITY_BADGE: Record<string, string> = {
  LOW: "bg-gray-500/15 text-gray-400",
  MEDIUM: "bg-amber-500/15 text-amber-400",
  HIGH: "bg-orange-500/15 text-orange-400",
  URGENT: "bg-red-500/15 text-red-400",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtNum(n: number) {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toFixed(2);
}

function abbrev(addr?: string) {
  if (!addr) return null;
  return `${addr.slice(0, 5)}…${addr.slice(-4)}`;
}

function computeMonthlySignups(users: AdminUser[], months = 6) {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const label = d.toLocaleString("en-US", { month: "short" });
    const count = users.filter(u => {
      const ud = new Date(u.createdAt);
      return ud.getFullYear() === d.getFullYear() && ud.getMonth() === d.getMonth();
    }).length;
    return { month: label, signups: count };
  });
}

function computeMonthlyVolume(users: AdminUser[], months = 6) {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (months - 1 - i), 1);
    const label = d.toLocaleString("en-US", { month: "short" });
    const vol = users
      .filter(u => {
        const ud = new Date(u.createdAt);
        return ud.getFullYear() === d.getFullYear() && ud.getMonth() === d.getMonth();
      })
      .reduce((s, u) => s + (u.totalVolume || 0), 0);
    return { month: label, volume: Math.round(vol * 100) / 100 };
  });
}


// ─── Small reusable pieces ────────────────────────────────────────────────────

function Toast({ msg, type }: { msg: string; type: "success" | "error" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className={`fixed top-4 right-4 z-[200] flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium shadow-xl backdrop-blur-sm border ${
        type === "error"
          ? "bg-red-500/90 border-red-400/30 text-white"
          : "bg-emerald-500/90 border-emerald-400/30 text-white"
      }`}
    >
      {type === "error" ? <AlertCircle className="h-4 w-4" /> : <Check className="h-4 w-4" />}
      {msg}
    </motion.div>
  );
}

function useToast() {
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const show = (msg: string, type: "success" | "error" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };
  return { toast, show };
}

function StatCard({
  label,
  value,
  icon: Icon,
  color = PRIMARY,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color?: string;
  sub?: string;
}) {
  return (
    <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-5 flex flex-col gap-3 relative overflow-hidden">
      <div className="flex items-center justify-between">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${color}18` }}
        >
          <span style={{ color }}><Icon className="w-5 h-5" /></span>
        </div>
        {/* Decorative large icon */}
        <div className="absolute bottom-2 right-3 opacity-[0.04] pointer-events-none" style={{ color }}>
          <Icon className="w-16 h-16" />
        </div>
      </div>
      <div>
        <p className="text-[var(--color-text-muted)] text-xs font-medium uppercase tracking-wide mb-1">{label}</p>
        <p className="text-[var(--color-text-primary)] text-[26px] font-semibold leading-none">{value}</p>
        {sub && <p className="text-[var(--color-text-muted)] text-xs mt-1.5">{sub}</p>}
      </div>
    </div>
  );
}

function CopyCell({ value }: { value?: string }) {
  const [copied, setCopied] = useState(false);
  if (!value) return <span className="text-[var(--color-text-muted)] text-xs">—</span>;
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
      title={value}
      className="flex items-center gap-1 group font-mono text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
    >
      <span>{abbrev(value)}</span>
      {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3 opacity-0 group-hover:opacity-100" />}
    </button>
  );
}

function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-start justify-center z-[100] p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2 }}
        className={`bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-[20px] p-6 w-full my-8 shadow-2xl ${wide ? "max-w-3xl" : "max-w-md"}`}
      >
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-bg-tertiary)] transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

function ModalActions({ onSave, onCancel, saveLabel = "Save" }: { onSave: () => void; onCancel: () => void; saveLabel?: string }) {
  return (
    <div className="flex gap-3 mt-6">
      <button onClick={onSave} className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90" style={{ background: PRIMARY }}>{saveLabel}</button>
      <button onClick={onCancel} className="flex-1 py-2.5 bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] rounded-xl border border-[var(--color-border-primary)] text-sm hover:opacity-80 transition-opacity">Cancel</button>
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 border border-[var(--color-border-input)] rounded-xl bg-[var(--color-bg-input)] text-[var(--color-text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30 transition-all";
const labelCls = "block text-xs text-[var(--color-text-muted)] mb-1.5 font-medium uppercase tracking-wide";

// ─── Custom chart tooltip ─────────────────────────────────────────────────────

function ChartTip({ active, payload, label, formatter }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string; formatter?: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-xl px-3 py-2.5 shadow-2xl backdrop-blur-sm text-xs space-y-1">
      {label && <p className="text-[var(--color-text-muted)] font-medium mb-1">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-[var(--color-text-secondary)] capitalize">{p.name}:</span>
          <span className="text-[var(--color-text-primary)] font-semibold">{formatter ? formatter(p.value) : p.value}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Section: Overview ────────────────────────────────────────────────────────

function OverviewSection({ analytics, users }: { analytics: Analytics; users: AdminUser[] }) {
  const recentUsers = useMemo(() => [...users].slice(0, 8), [users]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Users" value={analytics.totalUsers} icon={Users} color="#6366f1" />
        <StatCard label="Payment Links" value={analytics.totalPayments} icon={CreditCard} color="#10b981" />
        <StatCard label="Active Users" value={analytics.activeUsers} icon={Activity} color={PRIMARY} sub="Created a payment link or wallet" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Volume" value={`$${fmtNum(analytics.totalVolume)}`} icon={DollarSign} color="#6366f1" sub="All payment links" />
        <StatCard label="Pending Volume" value={`$${fmtNum(analytics.totalPendingVolume)}`} icon={AlertCircle} color="#f59e0b" sub="Awaiting payment" />
        <StatCard label="Completed Volume" value={`$${fmtNum(analytics.totalCompletedVolume)}`} icon={TrendingUp} color="#10b981" sub="Successfully paid" />
        <StatCard label="Expired Volume" value={`$${fmtNum(analytics.totalExpiredVolume)}`} icon={X} color="#ef4444" sub="Unpaid & expired" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 30-day activity */}
        <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
          <h3 className="text-[var(--color-text-primary)] font-semibold mb-4">Last 30 Days</h3>
          <div className="space-y-4">
            {[
              { label: "New Users", value: analytics.recentActivity?.newUsers ?? 0, color: "#6366f1" },
              { label: "New Payments", value: analytics.recentActivity?.newPayments ?? 0, color: PRIMARY },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between mb-1.5 text-sm">
                  <span className="text-[var(--color-text-muted)]">{label}</span>
                  <span className="text-[var(--color-text-primary)] font-semibold">{value}</span>
                </div>
                <div className="h-1.5 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, (value / Math.max(1, analytics.totalUsers)) * 100)}%`,
                      background: color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-[var(--color-border-primary)] grid grid-cols-2 gap-3">
            {[
              { label: "Pending", value: analytics.totalPendingVolume, color: "#f59e0b" },
              { label: "Completed", value: analytics.totalCompletedVolume, color: "#10b981" },
              { label: "Expired", value: analytics.totalExpiredVolume, color: "#ef4444" },
              { label: "Total", value: analytics.totalVolume, color: "#6366f1" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-[var(--color-bg-tertiary)] rounded-xl p-3">
                <div className="w-2 h-2 rounded-full mb-1.5" style={{ background: color }} />
                <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wide">{label}</p>
                <p className="text-sm font-semibold text-[var(--color-text-primary)] mt-0.5">${fmtNum(value)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent signups */}
        <div className="lg:col-span-2 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
          <h3 className="text-[var(--color-text-primary)] font-semibold mb-4">Recent Signups</h3>
          <div className="space-y-2">
            {recentUsers.length === 0 ? (
              <p className="text-[var(--color-text-muted)] text-sm text-center py-6">No users yet</p>
            ) : recentUsers.map(u => (
              <div key={u.id} className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-[var(--color-bg-tertiary)] transition-colors group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: `${PRIMARY}cc` }}>
                    {u.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-[var(--color-text-primary)] font-medium">{u.email}</p>
                    {u.name && <p className="text-xs text-[var(--color-text-muted)]">{u.name}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[var(--color-text-muted)]">{new Date(u.createdAt).toLocaleDateString()}</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUS_BADGE[u.status || "ACTIVE"]}`}>{u.status || "ACTIVE"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Section: Analytics ───────────────────────────────────────────────────────

function AnalyticsSection({ analytics, users }: { analytics: Analytics; users: AdminUser[] }) {
  const gradId = useId().replace(/:/g, "");
  const barGradId = useId().replace(/:/g, "");
  const monthlySignups = useMemo(() => computeMonthlySignups(users), [users]);
  const monthlyVolume = useMemo(() => computeMonthlyVolume(users), [users]);

  const statusData = useMemo(() => [
    { name: "Completed", value: Math.round(analytics.totalCompletedVolume * 100) / 100, color: CHART_COLORS.completed },
    { name: "Pending", value: Math.round(analytics.totalPendingVolume * 100) / 100, color: CHART_COLORS.pending },
    { name: "Expired", value: Math.round(analytics.totalExpiredVolume * 100) / 100, color: CHART_COLORS.expired },
  ].filter(d => d.value > 0), [analytics]);

  const totalStatusVol = statusData.reduce((s, d) => s + d.value, 0);

  const topUsers = useMemo(() =>
    [...users]
      .filter(u => (u.totalVolume || 0) > 0)
      .sort((a, b) => (b.totalVolume || 0) - (a.totalVolume || 0))
      .slice(0, 6)
      .map(u => ({ email: u.email.split("@")[0], volume: u.totalVolume || 0 })),
    [users]);

  return (
    <div className="space-y-6">
      {/* Stat cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Users" value={analytics.totalUsers} icon={Users} color="#6366f1" />
        <StatCard label="Total Payments" value={analytics.totalPayments} icon={CreditCard} color="#10b981" />
        <StatCard label="Active Users" value={analytics.activeUsers} icon={Activity} color={PRIMARY} sub="Created a payment link or wallet" />
      </div>

      {/* Row 1: Volume area chart + Status donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Volume over time area */}
        <div className="lg:col-span-2 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[var(--color-text-primary)] font-semibold">Volume by User Cohort</h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Monthly volume from users who signed up that month</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--color-border-primary)] text-[var(--color-text-muted)]">
              <span className="w-2 h-2 rounded-full" style={{ background: PRIMARY }} />
              Volume ($)
            </div>
          </div>
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyVolume} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id={`vol-${gradId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PRIMARY} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={PRIMARY} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-primary)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-muted)", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-muted)", fontSize: 11 }} tickFormatter={v => `$${fmtNum(v)}`} width={55} />
                <Tooltip content={(props) => <ChartTip {...props as Parameters<typeof ChartTip>[0]} formatter={v => `$${fmtNum(v)}`} />} />
                <Area type="monotone" dataKey="volume" stroke={PRIMARY} strokeWidth={2.5} fill={`url(#vol-${gradId})`} dot={{ fill: PRIMARY, r: 3, strokeWidth: 0 }} activeDot={{ r: 5, fill: PRIMARY }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment status donut */}
        <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6 flex flex-col">
          <h3 className="text-[var(--color-text-primary)] font-semibold mb-1">Payment Status</h3>
          <p className="text-xs text-[var(--color-text-muted)] mb-4">Volume distribution</p>
          {statusData.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[var(--color-text-muted)] text-sm">No payment data</p>
            </div>
          ) : (
            <>
              <div className="flex justify-center" style={{ height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value" strokeWidth={0} cornerRadius={4}>
                      {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip content={(props) => <ChartTip {...props as Parameters<typeof ChartTip>[0]} formatter={v => `$${fmtNum(v)}`} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 space-y-2.5">
                {statusData.map(d => (
                  <div key={d.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                      <span className="text-sm text-[var(--color-text-secondary)]">{d.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-[var(--color-text-primary)]">${fmtNum(d.value)}</span>
                      <span className="text-xs text-[var(--color-text-muted)] ml-1.5">{totalStatusVol > 0 ? `${((d.value / totalStatusVol) * 100).toFixed(0)}%` : "—"}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Row 2: User signups bar + Top users */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly signups bar chart */}
        <div className="lg:col-span-2 bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[var(--color-text-primary)] font-semibold">New User Signups</h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">Monthly new registrations (last 6 months)</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-[var(--color-border-primary)] text-[var(--color-text-muted)]">
              <span className="w-2 h-2 rounded-full" style={{ background: "#6366f1" }} />
              Users
            </div>
          </div>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySignups} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
                <defs>
                  <linearGradient id={`bar-${barGradId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0.5} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-primary)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-muted)", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--color-text-muted)", fontSize: 11 }} allowDecimals={false} width={30} />
                <Tooltip content={(props) => <ChartTip {...props as Parameters<typeof ChartTip>[0]} />} />
                <Bar dataKey="signups" fill={`url(#bar-${barGradId})`} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top users by volume */}
        <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6 flex flex-col">
          <h3 className="text-[var(--color-text-primary)] font-semibold mb-1">Top Users</h3>
          <p className="text-xs text-[var(--color-text-muted)] mb-4">By total payment volume</p>
          {topUsers.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-[var(--color-text-muted)] text-sm">No volume data</p>
            </div>
          ) : (
            <div className="space-y-3 flex-1">
              {topUsers.map((u, i) => {
                const pct = (u.volume / topUsers[0].volume) * 100;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[var(--color-text-secondary)] truncate max-w-[120px]" title={u.email}>{u.email}</span>
                      <span className="text-[var(--color-text-primary)] font-semibold flex-shrink-0 ml-2">${fmtNum(u.volume)}</span>
                    </div>
                    <div className="h-1.5 bg-[var(--color-bg-tertiary)] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: PRIMARY, opacity: 0.8 - i * 0.1 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Section: Users ───────────────────────────────────────────────────────────

function UsersSection({
  users, pagination, isLoading, searchTerm, setSearchTerm,
  activeOnly, setActiveOnly,
  onSearch, onPage, onCreateUser, onEditUser, onDeleteUser,
  show,
}: {
  users: AdminUser[];
  pagination: { currentPage: number; totalPages: number; totalUsers: number };
  isLoading: boolean;
  searchTerm: string;
  setSearchTerm: (v: string) => void;
  activeOnly: boolean;
  setActiveOnly: (v: boolean) => void;
  onSearch: () => void;
  onPage: (p: number) => void;
  onCreateUser: () => void;
  onEditUser: (u: AdminUser) => void;
  onDeleteUser: (id: string) => void;
  show: boolean;
}) {
  if (!show) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search by email or wallet…"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onKeyDown={e => e.key === "Enter" && onSearch()}
              className="w-full pl-10 pr-4 py-2.5 border border-[var(--color-border-input)] rounded-xl bg-[var(--color-bg-input)] text-[var(--color-text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
            />
          </div>
          <button
            onClick={() => setActiveOnly(!activeOnly)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all whitespace-nowrap"
            style={activeOnly
              ? { background: `${PRIMARY}18`, borderColor: PRIMARY, color: PRIMARY }
              : { background: "var(--color-bg-tertiary)", borderColor: "var(--color-border-primary)", color: "var(--color-text-muted)" }
            }
          >
            <Activity className="h-4 w-4" />
            Active Only
          </button>
        </div>
        <button
          onClick={onCreateUser}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
          style={{ background: PRIMARY }}
        >
          <UserPlus className="h-4 w-4" />Add User
        </button>
      </div>

      <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border-primary)]">
                  {["User", "Wallets", "Links", "Volume", "Status", "Joined", ""].map(h => (
                    <th key={h} className="text-left px-5 py-3.5 text-[var(--color-text-muted)] text-xs font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => (
                  <tr key={u.id} className={`border-b border-[var(--color-border-primary)] last:border-0 hover:bg-[var(--color-bg-tertiary)] transition-colors ${idx % 2 === 0 ? "" : "bg-[var(--color-bg-tertiary)]/30"}`}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: `${PRIMARY}cc` }}>
                          {u.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[var(--color-text-primary)] text-sm font-medium">{u.email}</span>
                            {u.isAdmin && <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/15 text-red-400 font-medium">Admin</span>}
                          </div>
                          {u.name && <span className="text-xs text-[var(--color-text-muted)]">{u.name}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="space-y-0.5">
                        {u.walletAddress && <div className="flex items-center gap-1"><span className="text-[9px] font-bold text-violet-400 w-7">SOL</span><CopyCell value={u.walletAddress} /></div>}
                        {u.ethAddress && <div className="flex items-center gap-1"><span className="text-[9px] font-bold text-blue-400 w-7">ETH</span><CopyCell value={u.ethAddress} /></div>}
                        {u.bnbAddress && <div className="flex items-center gap-1"><span className="text-[9px] font-bold text-amber-400 w-7">BNB</span><CopyCell value={u.bnbAddress} /></div>}
                        {u.btcAddress && <div className="flex items-center gap-1"><span className="text-[9px] font-bold text-orange-400 w-7">BTC</span><CopyCell value={u.btcAddress} /></div>}
                        {u.tronAddress && <div className="flex items-center gap-1"><span className="text-[9px] font-bold text-red-400 w-7">TRX</span><CopyCell value={u.tronAddress} /></div>}
                        {!u.walletAddress && !u.ethAddress && !u.bnbAddress && !u.btcAddress && !u.tronAddress && <span className="text-xs text-[var(--color-text-muted)]">—</span>}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <span className="font-mono text-sm font-semibold text-[var(--color-text-primary)]">{u.customerPayments ?? 0}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div>
                        <span className="text-sm font-semibold text-[var(--color-text-primary)]">${fmtNum(u.totalVolume ?? 0)}</span>
                        <p className="text-[10px] text-emerald-400 mt-0.5">✓ ${fmtNum(u.completedVolume ?? 0)}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_BADGE[u.status || "ACTIVE"]}`}>{u.status || "ACTIVE"}</span>
                      {u.subscriptionTier && <p className="mt-1"><span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">{u.subscriptionTier}</span></p>}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--color-text-muted)] whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button onClick={() => onEditUser(u)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:text-blue-400 hover:bg-blue-400/10 transition-colors">
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => onDeleteUser(u.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:text-red-400 hover:bg-red-400/10 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-[var(--color-border-primary)]">
            <p className="text-xs text-[var(--color-text-muted)]">
              {pagination.totalUsers} users · Page {pagination.currentPage} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onPage(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-bg-tertiary)] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => onPage(p)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${p === pagination.currentPage ? "text-white" : "text-[var(--color-text-muted)] hover:bg-[var(--color-bg-tertiary)]"}`}
                    style={p === pagination.currentPage ? { background: PRIMARY } : {}}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                onClick={() => onPage(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-bg-tertiary)] disabled:opacity-40 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Section: Tickets ─────────────────────────────────────────────────────────

function TicketSection({
  tickets, stats, selectedTicket, reply, setReply,
  statusFilter, setStatusFilter, priorityFilter, setPriorityFilter,
  onSelect, onClose, onReply, onStatusChange, accent,
}: {
  tickets: Ticket[]; stats: Record<string, number>; selectedTicket: Ticket | null;
  reply: string; setReply: (v: string) => void;
  statusFilter: string; setStatusFilter: (v: string) => void;
  priorityFilter: string; setPriorityFilter: (v: string) => void;
  onSelect: (id: string) => void; onClose: () => void;
  onReply: (e: React.FormEvent) => void;
  onStatusChange: (id: string, status: string) => void;
  accent: string;
}) {
  const accentStyle = { background: accent };
  const accentRing = `rgba(${accent === PRIMARY ? "254,78,0" : "16,185,129"}, 0.3)`;

  return (
    <div className="space-y-5">
      {/* Stats bar */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {([["Total", stats.totalTickets, "#6366f1"], ["Open", stats.openTickets, "#10b981"], ["In Progress", stats.inProgressTickets, "#3b82f6"], ["Resolved", stats.resolvedTickets, "#8b5cf6"], ["Closed", stats.closedTickets, "#64748b"], ["Urgent", stats.urgentTickets, "#ef4444"]] as [string, number, string][]).map(([label, count, color]) => (
          <div key={label} className="bg-[var(--color-bg-secondary)] rounded-[16px] border border-[var(--color-border-primary)] p-4 text-center">
            <p className="text-2xl font-bold" style={{ color }}>{count ?? 0}</p>
            <p className="text-[10px] text-[var(--color-text-muted)] mt-1 uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: statusFilter, onChange: setStatusFilter, opts: ["", "OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"], placeholder: "All Statuses" },
          { value: priorityFilter, onChange: setPriorityFilter, opts: ["", "LOW", "MEDIUM", "HIGH", "URGENT"], placeholder: "All Priorities" },
        ].map(({ value, onChange, opts, placeholder }, i) => (
          <select
            key={i}
            value={value}
            onChange={e => onChange(e.target.value)}
            className="px-3 py-2 text-sm border border-[var(--color-border-input)] rounded-xl bg-[var(--color-bg-input)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
          >
            {opts.map(o => <option key={o} value={o}>{o || placeholder}</option>)}
          </select>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* Ticket list */}
        <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
          {tickets.length === 0 ? (
            <div className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-10 text-center">
              <Ticket className="w-10 h-10 mx-auto mb-3 text-[var(--color-text-muted)] opacity-40" />
              <p className="text-[var(--color-text-muted)] text-sm">No tickets found</p>
            </div>
          ) : tickets.map(t => (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`w-full text-left bg-[var(--color-bg-secondary)] rounded-[16px] border p-4 transition-all ${
                selectedTicket?.id === t.id
                  ? "border-[var(--color-primary)] shadow-sm"
                  : "border-[var(--color-border-primary)] hover:border-[var(--color-primary)]/40"
              }`}
              style={selectedTicket?.id === t.id ? { boxShadow: `0 0 0 1px ${accentRing}` } : {}}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-[var(--color-text-primary)] truncate">{t.subject}</h4>
                  {t.email && <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{t.email}</p>}
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${TICKET_STATUS_BADGE[t.status] || "bg-gray-500/15 text-gray-400"}`}>{t.status}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${PRIORITY_BADGE[t.priority] || ""}`}>{t.priority}</span>
                <span className="text-[10px] text-[var(--color-text-muted)]">{new Date(t.createdAt).toLocaleDateString()}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Ticket detail */}
        <AnimatePresence mode="wait">
          {selectedTicket ? (
            <motion.div
              key={selectedTicket.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-[var(--color-border-primary)] p-6 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-[var(--color-text-primary)]">{selectedTicket.subject}</h3>
                  {selectedTicket.email && <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{selectedTicket.email}</p>}
                </div>
                <button onClick={onClose} className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--color-text-muted)] hover:bg-[var(--color-bg-tertiary)] flex-shrink-0">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status buttons */}
              <div className="flex gap-2 flex-wrap">
                {["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"].map(s => (
                  <button
                    key={s}
                    onClick={() => onStatusChange(selectedTicket.id, s)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      selectedTicket.status === s
                        ? "text-white"
                        : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                    }`}
                    style={selectedTicket.status === s ? accentStyle : {}}
                  >
                    {s.replace("_", " ")}
                  </button>
                ))}
              </div>

              {/* Description */}
              <div className="bg-[var(--color-bg-tertiary)] rounded-xl p-3.5 text-sm text-[var(--color-text-secondary)] leading-relaxed">
                {selectedTicket.description}
              </div>

              {/* Messages */}
              {selectedTicket.messages && selectedTicket.messages.length > 0 && (
                <div className="space-y-2.5 max-h-52 overflow-y-auto">
                  {selectedTicket.messages.map(m => (
                    <div
                      key={m.id}
                      className={`p-3 rounded-xl text-sm ${
                        m.isAdmin
                          ? "border border-[var(--color-primary)]/20 text-[var(--color-text-secondary)]"
                          : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]"
                      }`}
                      style={m.isAdmin ? { background: `${accent}10` } : {}}
                    >
                      <p className="text-[10px] font-medium text-[var(--color-text-muted)] mb-1">
                        {m.isAdmin ? "Support Team" : "User"} · {new Date(m.createdAt).toLocaleString()}
                      </p>
                      {m.message}
                    </div>
                  ))}
                </div>
              )}

              {/* Reply form */}
              <form onSubmit={onReply} className="space-y-2 mt-auto">
                <textarea
                  value={reply}
                  onChange={e => setReply(e.target.value)}
                  placeholder="Write your reply…"
                  rows={3}
                  className="w-full px-3.5 py-2.5 border border-[var(--color-border-input)] rounded-xl bg-[var(--color-bg-input)] text-[var(--color-text-primary)] text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/30"
                />
                <button
                  type="submit"
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition-opacity"
                  style={accentStyle}
                >
                  <Send className="h-3.5 w-3.5" />Send Reply
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-[var(--color-bg-secondary)] rounded-[20px] border border-dashed border-[var(--color-border-primary)] p-10 flex flex-col items-center justify-center text-center"
            >
              <MessageSquare className="w-10 h-10 text-[var(--color-text-muted)] opacity-30 mb-3" />
              <p className="text-sm text-[var(--color-text-muted)]">Select a ticket to view details</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AdminPage() {
  const user = useSelector((state: RootState) => state.auth.user);
  const { toast, show } = useToast();

  const isAdmin = user?.isAdmin || user?.email === "admin@aurasepay.com" || user?.email?.includes("admin");

  const [section, setSection] = useState<Section>("overview");

  // Users state
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [analytics, setAnalytics] = useState<Analytics>({
    totalUsers: 0, totalPayments: 0, activeUsers: 0, totalCreditsIssued: 0, totalRevenue: 0,
    totalVolume: 0, totalPendingVolume: 0, totalCompletedVolume: 0, totalExpiredVolume: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeOnly, setActiveOnly] = useState(false);
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, totalUsers: 0 });

  // Modals
  const [showCreateUser, setShowCreateUser] = useState(false);
  const [showEditUser, setShowEditUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [newUser, setNewUser] = useState({ email: "", password: "", walletAddress: "", isAdmin: false, transactionCredits: 5 });
  const [creditAdjustment, setCreditAdjustment] = useState("");
  const [reason, setReason] = useState("");

  // Tickets state
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketStats, setTicketStats] = useState<Record<string, number>>({ totalTickets: 0, openTickets: 0, inProgressTickets: 0, resolvedTickets: 0, closedTickets: 0, urgentTickets: 0 });
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketReply, setTicketReply] = useState("");
  const [ticketStatusFilter, setTicketStatusFilter] = useState("");
  const [ticketPriorityFilter, setTicketPriorityFilter] = useState("");

  // Wallet tickets
  const [walletTickets, setWalletTickets] = useState<Ticket[]>([]);
  const [walletTicketStats, setWalletTicketStats] = useState<Record<string, number>>({ totalTickets: 0, openTickets: 0, inProgressTickets: 0, resolvedTickets: 0, closedTickets: 0, urgentTickets: 0 });
  const [selectedWalletTicket, setSelectedWalletTicket] = useState<Ticket | null>(null);
  const [walletTicketReply, setWalletTicketReply] = useState("");
  const [walletStatusFilter, setWalletStatusFilter] = useState("");
  const [walletPriorityFilter, setWalletPriorityFilter] = useState("");

  // ── Data fetching ──────────────────────────────────────────────────────────

  const fetchAdminData = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const [usersRes, analyticsRes] = await Promise.all([
        adminAPI.getUsers({ search: searchTerm, page, limit: 50, activeOnly: activeOnly ? 'true' : undefined }),
        adminAPI.getAnalytics(),
      ]);
      if (usersRes.data.success) {
        setUsers(usersRes.data.data.users);
        if (usersRes.data.data.pagination) setPagination(usersRes.data.data.pagination);
      }
      if (analyticsRes.data.success) setAnalytics(analyticsRes.data.data);
    } catch {
      show("Failed to load admin data", "error");
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, activeOnly]);

  const fetchTickets = useCallback(async () => {
    try {
      const params: Record<string, unknown> = { limit: 50 };
      if (ticketStatusFilter) params.status = ticketStatusFilter;
      if (ticketPriorityFilter) params.priority = ticketPriorityFilter;
      const [res, statsRes] = await Promise.all([adminAPI.getTickets(params), adminAPI.getTicketStats()]);
      if (res.data.success) setTickets(res.data.data.tickets);
      if (statsRes.data.success) setTicketStats(statsRes.data.data);
    } catch { show("Failed to load tickets", "error"); }
  }, [ticketStatusFilter, ticketPriorityFilter]);

  const fetchWalletTickets = useCallback(async () => {
    try {
      const params: Record<string, unknown> = { limit: 50 };
      if (walletStatusFilter) params.status = walletStatusFilter;
      if (walletPriorityFilter) params.priority = walletPriorityFilter;
      const [res, statsRes] = await Promise.all([adminAPI.getWalletTickets(params), adminAPI.getWalletTicketStats()]);
      if (res.data.success) setWalletTickets(res.data.data.tickets);
      if (statsRes.data.success) setWalletTicketStats(statsRes.data.data);
    } catch { show("Failed to load wallet tickets", "error"); }
  }, [walletStatusFilter, walletPriorityFilter]);

  useEffect(() => { if (isAdmin) fetchAdminData(); }, [isAdmin, fetchAdminData]);
  useEffect(() => { if (isAdmin && section === "tickets") fetchTickets(); }, [isAdmin, section, fetchTickets]);
  useEffect(() => { if (isAdmin && section === "walletTickets") fetchWalletTickets(); }, [isAdmin, section, fetchWalletTickets]);

  // ── User actions ───────────────────────────────────────────────────────────

  const handleCreateUser = async () => {
    if (!newUser.email || !newUser.password) { show("Email and password required", "error"); return; }
    try {
      const res = await adminAPI.createUser(newUser);
      if (res.data.success) {
        setUsers([res.data.data.user, ...users]);
        show("User created");
        setShowCreateUser(false);
        setNewUser({ email: "", password: "", walletAddress: "", isAdmin: false, transactionCredits: 5 });
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      show(err.response?.data?.error || "Failed to create user", "error");
    }
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;
    try {
      const res = await adminAPI.updateUser(selectedUser.id, selectedUser as unknown as Record<string, unknown>);
      if (res.data.success) {
        setUsers(users.map(u => u.id === selectedUser.id ? { ...u, ...res.data.data.user } : u));
        show("User updated");
        setShowEditUser(false); setSelectedUser(null);
      }
    } catch (e: unknown) {
      const err = e as { response?: { data?: { error?: string } } };
      show(err.response?.data?.error || "Failed to update user", "error");
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    try {
      await adminAPI.deleteUser(userId);
      setUsers(users.filter(u => u.id !== userId));
      show("User deleted");
    } catch { show("Failed to delete user", "error"); }
  };

  // ── Ticket actions ─────────────────────────────────────────────────────────

  const loadTicketDetails = async (id: string) => {
    try {
      const res = await adminAPI.getTicket(id);
      if (res.data.success) setSelectedTicket(res.data.data.ticket);
    } catch { show("Failed to load ticket", "error"); }
  };

  const handleTicketReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    try {
      await adminAPI.replyTicket(selectedTicket.id, ticketReply);
      show("Reply sent"); setTicketReply("");
      loadTicketDetails(selectedTicket.id); fetchTickets();
    } catch { show("Failed to send reply", "error"); }
  };

  const handleUpdateTicketStatus = async (id: string, status: string) => {
    try {
      await adminAPI.updateTicketStatus(id, status);
      show(`Ticket ${status.toLowerCase()}`);
      if (selectedTicket?.id === id) loadTicketDetails(id);
      fetchTickets();
    } catch { show("Failed to update ticket", "error"); }
  };

  const loadWalletTicketDetails = async (id: string) => {
    try {
      const res = await adminAPI.getWalletTicket(id);
      if (res.data.success) setSelectedWalletTicket(res.data.data.ticket);
    } catch { show("Failed to load wallet ticket", "error"); }
  };

  const handleWalletTicketReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalletTicket) return;
    try {
      await adminAPI.replyWalletTicket(selectedWalletTicket.id, walletTicketReply);
      show("Reply sent"); setWalletTicketReply("");
      loadWalletTicketDetails(selectedWalletTicket.id); fetchWalletTickets();
    } catch { show("Failed to send reply", "error"); }
  };

  const handleUpdateWalletTicketStatus = async (id: string, status: string) => {
    try {
      await adminAPI.updateWalletTicket(id, { status });
      show(`Ticket ${status.toLowerCase()}`);
      if (selectedWalletTicket?.id === id) loadWalletTicketDetails(id);
      fetchWalletTickets();
    } catch { show("Failed to update ticket", "error"); }
  };

  // ── Guard ──────────────────────────────────────────────────────────────────

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <Shield className="h-10 w-10 text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Access Denied</h2>
        <p className="text-[var(--color-text-muted)]">You don&apos;t have admin privileges.</p>
      </div>
    );
  }

  // ── Section nav ────────────────────────────────────────────────────────────

  const NAV_ITEMS: { id: Section; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "analytics", label: "Analytics", icon: BarChart2 },
    { id: "users", label: "Users", icon: Users, badge: analytics.totalUsers },
    { id: "tickets", label: "Support", icon: MessageSquare, badge: ticketStats.openTickets || undefined },
    { id: "walletTickets", label: "Wallet Tickets", icon: Wallet, badge: walletTicketStats.openTickets || undefined },
  ];

  return (
    <div className="space-y-6 pb-8">
      <AnimatePresence>{toast && <Toast msg={toast.msg} type={toast.type} />}</AnimatePresence>

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Admin Panel</h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">Platform management & analytics</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)]">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs text-[var(--color-text-muted)] font-medium">Live</span>
        </div>
      </div>

      {/* Section navigation */}
      <div className="flex items-center gap-1 p-1 bg-[var(--color-bg-secondary)] rounded-[16px] border border-[var(--color-border-primary)] w-fit max-w-full overflow-x-auto">
        {NAV_ITEMS.map(nav => {
          const Icon = nav.icon;
          const active = section === nav.id;
          return (
            <button
              key={nav.id}
              onClick={() => setSection(nav.id)}
              className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                active
                  ? "text-white shadow-sm"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-bg-tertiary)]"
              }`}
              style={active ? { background: PRIMARY } : {}}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              <span className="hidden sm:inline">{nav.label}</span>
              {nav.badge ? (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${active ? "bg-white/20 text-white" : "bg-[var(--color-primary)]/15 text-[var(--color-primary)]"}`}>
                  {nav.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={section}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
        >
          {isLoading && section === "overview" ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-10 h-10 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {section === "overview" && <OverviewSection analytics={analytics} users={users} />}
              {section === "analytics" && <AnalyticsSection analytics={analytics} users={users} />}
              {section === "users" && (
                <UsersSection
                  users={users} pagination={pagination} isLoading={isLoading}
                  searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                  activeOnly={activeOnly} setActiveOnly={setActiveOnly}
                  onSearch={() => fetchAdminData()} onPage={fetchAdminData}
                  onCreateUser={() => setShowCreateUser(true)}
                  onEditUser={u => { setSelectedUser({ ...u }); setShowEditUser(true); }}
                  onDeleteUser={handleDeleteUser}
                  show
                />
              )}
              {section === "tickets" && (
                <TicketSection
                  tickets={tickets} stats={ticketStats} selectedTicket={selectedTicket}
                  reply={ticketReply} setReply={setTicketReply}
                  statusFilter={ticketStatusFilter} setStatusFilter={setTicketStatusFilter}
                  priorityFilter={ticketPriorityFilter} setPriorityFilter={setTicketPriorityFilter}
                  onSelect={loadTicketDetails} onClose={() => setSelectedTicket(null)}
                  onReply={handleTicketReply} onStatusChange={handleUpdateTicketStatus}
                  accent={PRIMARY}
                />
              )}
              {section === "walletTickets" && (
                <TicketSection
                  tickets={walletTickets} stats={walletTicketStats} selectedTicket={selectedWalletTicket}
                  reply={walletTicketReply} setReply={setWalletTicketReply}
                  statusFilter={walletStatusFilter} setStatusFilter={setWalletStatusFilter}
                  priorityFilter={walletPriorityFilter} setPriorityFilter={setWalletPriorityFilter}
                  onSelect={loadWalletTicketDetails} onClose={() => setSelectedWalletTicket(null)}
                  onReply={handleWalletTicketReply} onStatusChange={handleUpdateWalletTicketStatus}
                  accent="#10b981"
                />
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showCreateUser && (
          <Modal title="Create User" onClose={() => setShowCreateUser(false)}>
            <div className="space-y-3">
              {([
                { label: "Email *", field: "email", type: "email", placeholder: "user@example.com" },
                { label: "Password *", field: "password", type: "password", placeholder: "Min. 6 characters" },
                { label: "Initial Credits", field: "transactionCredits", type: "number", placeholder: "5" },
              ] as { label: string; field: keyof typeof newUser; type: string; placeholder: string }[]).map(({ label, field, type, placeholder }) => (
                <div key={field}>
                  <label className={labelCls}>{label}</label>
                  <input type={type} placeholder={placeholder} value={String(newUser[field] ?? "")}
                    onChange={e => setNewUser({ ...newUser, [field]: type === "number" ? parseInt(e.target.value) || 0 : e.target.value })}
                    className={inputCls} />
                </div>
              ))}
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={newUser.isAdmin} onChange={e => setNewUser({ ...newUser, isAdmin: e.target.checked })} className="w-4 h-4 rounded accent-[var(--color-primary)]" />
                <span className="text-sm text-[var(--color-text-secondary)]">Grant admin privileges</span>
              </label>
            </div>
            <ModalActions onSave={handleCreateUser} onCancel={() => setShowCreateUser(false)} saveLabel="Create User" />
          </Modal>
        )}

        {showEditUser && selectedUser && (
          <Modal title={`Edit: ${selectedUser.email}`} onClose={() => setShowEditUser(false)} wide>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 max-h-[60vh] overflow-y-auto pr-1">
              <div className="space-y-3">
                <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Account</p>
                <div><label className={labelCls}>Email</label>
                  <input type="email" value={selectedUser.email} onChange={e => setSelectedUser({ ...selectedUser, email: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls}>Credits</label>
                  <input type="number" value={selectedUser.transactionCredits} onChange={e => setSelectedUser({ ...selectedUser, transactionCredits: parseInt(e.target.value) || 0 })} className={inputCls} /></div>
                <div><label className={labelCls}>Status</label>
                  <select value={selectedUser.status || "ACTIVE"} onChange={e => setSelectedUser({ ...selectedUser, status: e.target.value })} className={inputCls}>
                    {["ACTIVE", "INACTIVE", "SUSPENDED"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select></div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" checked={selectedUser.isAdmin} onChange={e => setSelectedUser({ ...selectedUser, isAdmin: e.target.checked })} className="w-4 h-4 rounded accent-[var(--color-primary)]" />
                  <span className="text-sm text-[var(--color-text-secondary)]">Admin privileges</span>
                </label>

                <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest pt-2">Profile</p>
                {([
                  { label: "Full Name", field: "name", placeholder: "John Doe" },
                  { label: "Company", field: "companyName", placeholder: "Acme Inc." },
                  { label: "Position", field: "position", placeholder: "CEO" },
                  { label: "Location", field: "location", placeholder: "Dubai, UAE" },
                ] as { label: string; field: keyof AdminUser; placeholder: string }[]).map(({ label, field, placeholder }) => (
                  <div key={field}><label className={labelCls}>{label}</label>
                    <input type="text" value={String(selectedUser[field] ?? "")} placeholder={placeholder}
                      onChange={e => setSelectedUser({ ...selectedUser, [field]: e.target.value })} className={inputCls} /></div>
                ))}
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest">Business</p>
                {([
                  { label: "Legal / Trade Name", field: "legalTradeName", placeholder: "Legal entity name" },
                  { label: "Registered Address", field: "registeredAddress", placeholder: "123 Main St, City" },
                  { label: "Company Mobile", field: "companyMobile", placeholder: "+971 50 000 0000" },
                  { label: "Tax Number", field: "taxNumber", placeholder: "TRN / VAT number" },
                ] as { label: string; field: keyof AdminUser; placeholder: string }[]).map(({ label, field, placeholder }) => (
                  <div key={field}><label className={labelCls}>{label}</label>
                    <input type="text" value={String(selectedUser[field] ?? "")} placeholder={placeholder}
                      onChange={e => setSelectedUser({ ...selectedUser, [field]: e.target.value })} className={inputCls} /></div>
                ))}

                <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest pt-2">Wallets <span className="normal-case font-normal">(read-only)</span></p>
                {[
                  { label: "SOL", field: "walletAddress" as keyof AdminUser, color: "text-violet-400" },
                  { label: "ETH", field: "ethAddress" as keyof AdminUser, color: "text-blue-400" },
                  { label: "BNB", field: "bnbAddress" as keyof AdminUser, color: "text-amber-400" },
                  { label: "BTC", field: "btcAddress" as keyof AdminUser, color: "text-orange-400" },
                  { label: "TRX", field: "tronAddress" as keyof AdminUser, color: "text-red-400" },
                ].map(({ label, field, color }) => (
                  <div key={field} className="flex items-center gap-2 py-1.5 px-3 bg-[var(--color-bg-tertiary)] rounded-xl">
                    <span className={`text-[10px] font-bold w-7 ${color}`}>{label}</span>
                    <span className={`font-mono text-xs ${color} break-all flex-1`}>{String(selectedUser[field] ?? "") || <span className="text-[var(--color-text-muted)] font-sans">Not set</span>}</span>
                  </div>
                ))}

                <p className="text-xs font-bold text-[var(--color-text-muted)] uppercase tracking-widest pt-2">Stats</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: "Payment Links", value: selectedUser.customerPayments ?? 0 },
                    { label: "Credit Purchases", value: selectedUser.creditPurchases ?? 0 },
                    { label: "Total Volume", value: `$${fmtNum(selectedUser.totalVolume ?? 0)}` },
                    { label: "Joined", value: new Date(selectedUser.createdAt).toLocaleDateString() },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-[var(--color-bg-tertiary)] rounded-xl p-3">
                      <p className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wide">{label}</p>
                      <p className="text-sm font-semibold text-[var(--color-text-primary)] mt-0.5">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <ModalActions onSave={handleUpdateUser} onCancel={() => setShowEditUser(false)} saveLabel="Save Changes" />
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
