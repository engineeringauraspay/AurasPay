"use client";

import { useState } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Mail,
  Send,
  CheckCircle,
  MessageSquare,
  Shield,
  Clock,
  Wallet,
} from "lucide-react";

export default function WalletHelpPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [ticketId, setTicketId] = useState("");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("WALLET");
  const [priority, setPriority] = useState("MEDIUM");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/wallet-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: name || null, subject, description, category, priority }),
      });

      const data = await response.json();

      if (response.ok) {
        setTicketId(data.data.ticketId);
        setIsSubmitted(true);
        setEmail(""); setName(""); setSubject(""); setDescription("");
        setCategory("WALLET"); setPriority("MEDIUM");
      } else {
        alert(data.error || "Failed to submit ticket");
      }
    } catch {
      alert("Error submitting ticket. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Ticket Submitted Successfully!</h2>
            <p className="text-lg text-gray-600 mb-6">
              Your support ticket has been received. Our team will respond to your email shortly.
            </p>
            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <p className="text-sm text-gray-600 mb-2">Your Ticket ID:</p>
              <p className="text-2xl font-mono font-bold text-purple-600">#{ticketId.substring(0, 8)}</p>
              <p className="text-sm text-gray-500 mt-4">
                Please save this ID for reference. We&apos;ve also sent a confirmation to <strong>{email}</strong>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => { setIsSubmitted(false); setTicketId(""); }}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
              >
                Submit Another Ticket
              </button>
              <Link
                href="/"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Wallet className="w-8 h-8 text-purple-600" />
              <h1 className="text-3xl font-bold text-gray-900">AURAS Wallet Support</h1>
            </div>
            <Link
              href="/dashboard/help"
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-purple-600 transition-colors"
            >
              <HelpCircle className="w-5 h-5" />
              Help Center
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Need Help with Your Wallet?</h2>
          <p className="text-xl text-gray-600">Submit a support ticket and our team will assist you via email</p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Clock, color: "blue", title: "Fast Response", desc: "We typically respond within 24 hours" },
            { icon: Shield, color: "purple", title: "Secure & Private", desc: "Your information is kept confidential" },
            { icon: MessageSquare, color: "green", title: "Email Updates", desc: "Get responses directly to your inbox" },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div key={title} className="bg-white rounded-lg shadow-md p-6 text-center">
              <div className={`inline-flex items-center justify-center w-12 h-12 bg-${color}-100 rounded-full mb-4`}>
                <Icon className={`w-6 h-6 text-${color}-600`} />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-600">{desc}</p>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Submit a Support Ticket</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">We&apos;ll send responses to this email</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name (Optional)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Your name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Subject *</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
                maxLength={200}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Brief description of your issue"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="WALLET">Wallet Issue</option>
                  <option value="TRANSACTION">Transaction Problem</option>
                  <option value="TECHNICAL">Technical Issue</option>
                  <option value="GENERAL">General Question</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority *</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="LOW">Low - General inquiry</option>
                  <option value="MEDIUM">Medium - Normal issue</option>
                  <option value="HIGH">High - Urgent issue</option>
                  <option value="URGENT">Urgent - Critical issue</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                maxLength={5000}
                rows={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Please provide as much detail as possible about your issue..."
              />
              <p className="text-sm text-gray-500 mt-1">{description.length}/5000 characters</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Include your wallet address, transaction IDs, and any error messages to help us assist you faster.
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              <Send className="w-5 h-5" />
              {isSubmitting ? "Submitting..." : "Submit Ticket"}
            </button>
          </form>
        </div>

        {/* FAQ */}
        <div className="bg-white rounded-xl shadow-lg p-8 mt-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Common Wallet Issues</h3>
          <div className="space-y-4">
            {[
              {
                q: "Can't see my balance",
                a: "Try refreshing your wallet or checking if you're connected to the correct network. If the issue persists, please submit a ticket.",
              },
              {
                q: "Transaction pending for too long",
                a: "Network congestion can cause delays. Check the transaction on a blockchain explorer using your transaction ID.",
              },
              {
                q: "Lost my wallet access",
                a: "You can recover your wallet using your recovery phrase. Never share your private keys or recovery phrase with anyone.",
              },
            ].map(({ q, a }) => (
              <div key={q}>
                <h4 className="font-semibold text-gray-900 mb-2">{q}</h4>
                <p className="text-gray-600 text-sm">{a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center mt-8 text-gray-600">
          <p className="mb-2">Need immediate assistance?</p>
          <a href="mailto:support@auraspay.com" className="text-purple-600 hover:text-purple-700 font-medium">
            support@auraspay.com
          </a>
        </div>
      </div>
    </div>
  );
}
