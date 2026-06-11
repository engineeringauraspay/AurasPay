"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  HelpCircle,
  Plus,
  Send,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronLeft,
  Filter,
} from "lucide-react";
import api from "@/services/api";

const STATUS_COLORS: Record<string, string> = {
  OPEN: "bg-green-500/10 text-green-400 border border-green-500/20",
  IN_PROGRESS: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  RESOLVED: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
  CLOSED: "bg-gray-500/10 text-gray-400 border border-gray-500/20",
};

const STATUS_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  OPEN: AlertCircle,
  IN_PROGRESS: Clock,
  RESOLVED: CheckCircle,
  CLOSED: XCircle,
};

const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-gray-500/10 text-gray-400 border border-gray-500/20",
  MEDIUM: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
  URGENT: "bg-red-500/10 text-red-400 border border-red-500/20",
};

interface Ticket {
  id: string;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  messageCount?: number;
  createdAt: string;
  messages?: Array<{ message: string; isAdminReply: boolean; createdAt: string }>;
}

function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 4000); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg text-white text-sm shadow-lg ${type === "success" ? "bg-green-600" : "bg-red-600"}`}>
      {message}
    </div>
  );
}

export default function HelpPage() {
  const searchParams = useSearchParams();
  const [activeView, setActiveView] = useState<"list" | "create" | "detail">("list");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("GENERAL");
  const [priority, setPriority] = useState("MEDIUM");
  const [replyMessage, setReplyMessage] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const showToast = (message: string, type: "success" | "error" = "success") => setToast({ message, type });

  useEffect(() => {
    fetchTickets();
    const ticketId = searchParams.get("ticket");
    if (ticketId) fetchTicketDetails(ticketId);
  }, []);

  const fetchTickets = async () => {
    setIsLoading(true);
    try {
      const url = statusFilter ? `/api/tickets?status=${statusFilter}` : "/api/tickets";
      const res = await api.get(url);
      setTickets(res.data.data.tickets);
    } catch {
      showToast("Failed to load tickets", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTicketDetails = async (ticketId: string) => {
    setIsLoading(true);
    try {
      const res = await api.get(`/api/tickets/${ticketId}`);
      setSelectedTicket(res.data.data.ticket);
      setActiveView("detail");
    } catch {
      showToast("Failed to load ticket details", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post("/api/tickets", { subject, description, category, priority });
      showToast("Ticket created successfully!");
      setSubject(""); setDescription(""); setCategory("GENERAL"); setPriority("MEDIUM");
      setActiveView("list");
      fetchTickets();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error;
      showToast(msg || "Failed to create ticket", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket) return;
    setIsSubmitting(true);
    try {
      await api.post(`/api/tickets/${selectedTicket.id}/messages`, { message: replyMessage });
      showToast("Reply sent!");
      setReplyMessage("");
      fetchTicketDetails(selectedTicket.id);
    } catch {
      showToast("Failed to send reply", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseTicket = async () => {
    if (!selectedTicket || !window.confirm("Are you sure you want to close this ticket?")) return;
    try {
      await api.put(`/api/tickets/${selectedTicket.id}`, { status: "CLOSED" });
      showToast("Ticket closed");
      fetchTicketDetails(selectedTicket.id);
      fetchTickets();
    } catch {
      showToast("Failed to close ticket", "error");
    }
  };

  const renderList = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text-primary)]">Help & Support</h1>
          <p className="text-[var(--color-text-muted)] mt-1">Create and track your support tickets</p>
        </div>
        <button
          onClick={() => setActiveView("create")}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Ticket
        </button>
      </div>

      <div className="mb-6 flex items-center gap-4">
        <Filter className="w-5 h-5 text-[var(--color-text-muted)]" />
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setTimeout(fetchTickets, 100); }}
          className="px-4 py-2 bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500"
        >
          <option value="">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto" />
          <p className="mt-4 text-[var(--color-text-muted)]">Loading tickets...</p>
        </div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12 bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)]">
          <HelpCircle className="w-16 h-16 text-[var(--color-text-muted)] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[var(--color-text-primary)] mb-2">No tickets yet</h3>
          <p className="text-[var(--color-text-muted)] mb-6">Create a support ticket and our team will help you.</p>
          <button
            onClick={() => setActiveView("create")}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Create First Ticket
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => {
            const StatusIcon = STATUS_ICONS[ticket.status] || AlertCircle;
            return (
              <div
                key={ticket.id}
                onClick={() => fetchTicketDetails(ticket.id)}
                className="bg-[var(--color-bg-card)] p-6 rounded-lg border border-[var(--color-border-primary)] hover:border-[var(--color-border-focus)] transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">{ticket.subject}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[ticket.status]}`}>
                        <StatusIcon className="w-3 h-3 inline mr-1" />
                        {ticket.status.replace("_", " ")}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[ticket.priority]}`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-[var(--color-text-muted)] text-sm mb-3 line-clamp-2">{ticket.description}</p>
                    <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)]">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        {ticket.messageCount || 0} {ticket.messageCount === 1 ? "reply" : "replies"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                      <span>{ticket.category}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const renderCreate = () => (
    <div>
      <button onClick={() => setActiveView("list")} className="flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] mb-6">
        <ChevronLeft className="w-5 h-5" />
        Back to tickets
      </button>

      <div className="bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)] p-8">
        <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-6">Create Support Ticket</h2>

        <form onSubmit={handleCreateTicket} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Subject *</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              required
              maxLength={200}
              className="w-full px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Brief description of your issue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500"
            >
              <option value="GENERAL">General</option>
              <option value="BILLING">Billing</option>
              <option value="TECHNICAL">Technical</option>
              <option value="PAYMENT">Payment</option>
              <option value="ACCOUNT">Account</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500"
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={5000}
              rows={8}
              className="w-full px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Describe your issue in detail..."
            />
            <p className="text-sm text-[var(--color-text-muted)] mt-1">{description.length}/5000 characters</p>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {isSubmitting ? "Creating..." : "Create Ticket"}
            </button>
            <button
              type="button"
              onClick={() => setActiveView("list")}
              className="px-6 py-3 border border-[var(--color-border-primary)] text-[var(--color-text-secondary)] rounded-lg hover:bg-[var(--color-bg-secondary)] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderDetail = () => {
    if (!selectedTicket) return null;
    const StatusIcon = STATUS_ICONS[selectedTicket.status] || AlertCircle;

    return (
      <div>
        <button
          onClick={() => { setActiveView("list"); setSelectedTicket(null); }}
          className="flex items-center gap-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          Back to tickets
        </button>

        <div className="bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)] p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">{selectedTicket.subject}</h1>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[selectedTicket.status]}`}>
                  <StatusIcon className="w-3 h-3 inline mr-1" />
                  {selectedTicket.status.replace("_", " ")}
                </span>
              </div>
              <div className="flex items-center gap-4 text-sm text-[var(--color-text-muted)] flex-wrap">
                <span>Ticket #{selectedTicket.id.substring(0, 8)}</span>
                <span>•</span>
                <span>{selectedTicket.category}</span>
                <span>•</span>
                <span className={`px-2 py-1 rounded text-xs ${PRIORITY_COLORS[selectedTicket.priority]}`}>
                  {selectedTicket.priority} Priority
                </span>
                <span>•</span>
                <span>Created {new Date(selectedTicket.createdAt).toLocaleString()}</span>
              </div>
            </div>
            {selectedTicket.status !== "CLOSED" && (
              <button
                onClick={handleCloseTicket}
                className="px-4 py-2 border border-[var(--color-border-primary)] text-[var(--color-text-secondary)] rounded-lg hover:bg-[var(--color-bg-secondary)] transition-colors"
              >
                Close Ticket
              </button>
            )}
          </div>
          <div className="mt-6 bg-[var(--color-bg-secondary)] rounded-lg p-4">
            <p className="text-sm text-[var(--color-text-muted)] mb-2">Original description:</p>
            <p className="text-[var(--color-text-primary)]">{selectedTicket.description}</p>
          </div>
        </div>

        <div className="bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)] p-6 mb-6">
          <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Messages</h2>
          {selectedTicket.messages && selectedTicket.messages.length > 0 ? (
            <div className="space-y-4">
              {selectedTicket.messages.map((reply, i) => (
                <div
                  key={i}
                  className={`p-4 rounded-lg ${reply.isAdminReply ? "bg-purple-900/20 border border-purple-700/30" : "bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)]"}`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-medium text-[var(--color-text-primary)]">
                      {reply.isAdminReply ? "Support Team" : "You"}
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)]">{new Date(reply.createdAt).toLocaleString()}</span>
                  </div>
                  <p className="text-[var(--color-text-secondary)]">{reply.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[var(--color-text-muted)] text-center py-4">No replies yet. Our team will respond soon.</p>
          )}
        </div>

        {selectedTicket.status !== "CLOSED" && (
          <div className="bg-[var(--color-bg-card)] rounded-lg border border-[var(--color-border-primary)] p-6">
            <h2 className="text-xl font-semibold text-[var(--color-text-primary)] mb-4">Add Reply</h2>
            <form onSubmit={handleSendReply} className="space-y-4">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                required
                rows={4}
                className="w-full px-4 py-2 bg-[var(--color-bg-secondary)] border border-[var(--color-border-primary)] rounded-lg text-[var(--color-text-primary)] focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Type your reply..."
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? "Sending..." : "Send Reply"}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      {activeView === "list" && renderList()}
      {activeView === "create" && renderCreate()}
      {activeView === "detail" && renderDetail()}
    </div>
  );
}
