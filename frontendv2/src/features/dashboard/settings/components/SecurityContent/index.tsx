"use client";

import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import {
  Key, Shield, Eye, EyeOff, Copy, Check,
  RefreshCw, Trash2, Plus, Lock, AlertCircle, CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogFooter, DialogTrigger,
} from "@/components/ui/dialog";
import SettingsSection from "@/components/settings-section";
import { authAPI } from "@/services/api";

// ── Copy button ───────────────────────────────────────────────────────────────
function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => navigator.clipboard.writeText(text).then(() => {
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      })}
      className="p-1.5 rounded hover:bg-[var(--color-bg-card)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
      title="Copy"
    >
      {copied ? <Check className="w-4 h-4 text-[var(--color-success)]" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

// ── API Key section ───────────────────────────────────────────────────────────
function ApiKeySection() {
  const [info, setInfo] = useState<{
    hasApiKey: boolean; apiKeyMasked: string | null;
    creditsRemaining: number; totalApiCalls: number;
  } | null>(null);
  const [fullKey, setFullKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const loadInfo = useCallback(() => {
    authAPI.getApiKeyInfo()
      .then((r) => setInfo(r.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => { loadInfo(); }, [loadInfo]);

  const flash = (ok: boolean, m: string) => {
    setStatus(ok ? "success" : "error");
    setMsg(m);
    setTimeout(() => setStatus("idle"), 4000);
  };

  const generate = async () => {
    setIsWorking(true);
    try {
      const r = await authAPI.generateApiKey();
      const key = r.data.data?.apiKey ?? null;
      setFullKey(key);
      setShowKey(true);
      loadInfo();
      flash(true, "New API key generated. Copy it now — it won't be shown again.");
    } catch {
      flash(false, "Failed to generate API key.");
    } finally { setIsWorking(false); }
  };

  const revoke = async () => {
    setIsWorking(true);
    try {
      await authAPI.revokeApiKey();
      setFullKey(null);
      setShowKey(false);
      loadInfo();
      flash(true, "API key revoked.");
    } catch {
      flash(false, "Failed to revoke API key.");
    } finally { setIsWorking(false); }
  };

  const displayKey = fullKey ?? info?.apiKeyMasked ?? "";

  return (
    <SettingsSection
      title="API Key"
      description="Use this key to authenticate API requests from your server."
      icon={<Key className="w-5 h-5" />}
    >
      {/* Status feedback */}
      {status !== "idle" && (
        <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${
          status === "success"
            ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
            : "bg-[var(--color-error)]/10 text-[var(--color-error)]"
        }`}>
          {status === "success"
            ? <CheckCircle className="w-4 h-4 shrink-0" />
            : <AlertCircle className="w-4 h-4 shrink-0" />}
          {msg}
        </div>
      )}

      {info?.hasApiKey ? (
        <div className="space-y-3">
          {/* Key display */}
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-lg px-3 py-2">
              <code className="flex-1 text-sm text-[var(--color-text-secondary)] font-mono truncate">
                {fullKey && showKey ? fullKey : displayKey}
              </code>
              {fullKey && (
                <button
                  onClick={() => setShowKey((s) => !s)}
                  className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
              {(fullKey ?? info?.apiKeyMasked) && (
                <CopyBtn text={fullKey ?? info?.apiKeyMasked ?? ""} />
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4 text-xs text-[var(--color-text-muted)]">
            <span>{info.totalApiCalls} total calls</span>
            <span>{info.creditsRemaining} credits remaining</span>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline" size="sm"
              onClick={generate} disabled={isWorking}
              className="gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </Button>
            <Button
              variant="outline" size="sm"
              onClick={revoke} disabled={isWorking}
              className="gap-1.5 text-[var(--color-error)] border-[var(--color-error)]/30 hover:bg-[var(--color-error)]/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Revoke
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[var(--color-text-muted)] text-sm">No API key yet.</p>
          <Button size="sm" onClick={generate} disabled={isWorking} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Generate API Key
          </Button>
        </div>
      )}
    </SettingsSection>
  );
}

// ── Webhook Secret section ────────────────────────────────────────────────────
function WebhookSection() {
  const [info, setInfo] = useState<{
    hasWebhookSecret: boolean; webhookSecretMasked: string | null;
  } | null>(null);
  const [fullSecret, setFullSecret] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const loadInfo = useCallback(() => {
    authAPI.getWebhookSecretInfo()
      .then((r) => setInfo(r.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => { loadInfo(); }, [loadInfo]);

  const flash = (ok: boolean, m: string) => {
    setStatus(ok ? "success" : "error");
    setMsg(m);
    setTimeout(() => setStatus("idle"), 4000);
  };

  const generate = async () => {
    setIsWorking(true);
    try {
      const r = await authAPI.generateWebhookSecret();
      setFullSecret(r.data.data?.webhookSecret ?? null);
      setShowSecret(true);
      loadInfo();
      flash(true, "Webhook secret generated. Copy it now.");
    } catch {
      flash(false, "Failed to generate webhook secret.");
    } finally { setIsWorking(false); }
  };

  const revoke = async () => {
    setIsWorking(true);
    try {
      await authAPI.revokeWebhookSecret();
      setFullSecret(null);
      setShowSecret(false);
      loadInfo();
      flash(true, "Webhook secret revoked.");
    } catch {
      flash(false, "Failed to revoke webhook secret.");
    } finally { setIsWorking(false); }
  };

  const displaySecret = fullSecret ?? info?.webhookSecretMasked ?? "";

  return (
    <SettingsSection
      title="Webhook Secret"
      description="Use this secret to verify that webhook events are sent by AurasPay."
      icon={<Shield className="w-5 h-5" />}
    >
      {status !== "idle" && (
        <div className={`flex items-center gap-2 text-sm p-3 rounded-lg ${
          status === "success"
            ? "bg-[var(--color-success)]/10 text-[var(--color-success)]"
            : "bg-[var(--color-error)]/10 text-[var(--color-error)]"
        }`}>
          {status === "success"
            ? <CheckCircle className="w-4 h-4 shrink-0" />
            : <AlertCircle className="w-4 h-4 shrink-0" />}
          {msg}
        </div>
      )}

      {info?.hasWebhookSecret ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 bg-[var(--color-bg-card)] border border-[var(--color-border-primary)] rounded-lg px-3 py-2">
              <code className="flex-1 text-sm text-[var(--color-text-secondary)] font-mono truncate">
                {fullSecret && showSecret ? fullSecret : displaySecret}
              </code>
              {fullSecret && (
                <button
                  onClick={() => setShowSecret((s) => !s)}
                  className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                >
                  {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
              {displaySecret && <CopyBtn text={fullSecret ?? displaySecret} />}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline" size="sm"
              onClick={generate} disabled={isWorking}
              className="gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Regenerate
            </Button>
            <Button
              variant="outline" size="sm"
              onClick={revoke} disabled={isWorking}
              className="gap-1.5 text-[var(--color-error)] border-[var(--color-error)]/30 hover:bg-[var(--color-error)]/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Revoke
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[var(--color-text-muted)] text-sm">No webhook secret yet.</p>
          <Button size="sm" onClick={generate} disabled={isWorking} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Generate Webhook Secret
          </Button>
        </div>
      )}
    </SettingsSection>
  );
}

// ── Change Password section ───────────────────────────────────────────────────
function ChangePasswordSection() {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [isWorking, setIsWorking] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleChange = async () => {
    if (form.next !== form.confirm) {
      setStatus("error"); setMsg("Passwords do not match.");
      return;
    }
    if (form.next.length < 8) {
      setStatus("error"); setMsg("Password must be at least 8 characters.");
      return;
    }
    setIsWorking(true);
    try {
      await authAPI.changePassword(form.current, form.next);
      setStatus("success"); setMsg("Password changed successfully.");
      setTimeout(() => { setOpen(false); setStatus("idle"); setForm({ current: "", next: "", confirm: "" }); }, 2000);
    } catch (err: unknown) {
      const m = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to change password.";
      setStatus("error"); setMsg(m);
    } finally { setIsWorking(false); }
  };

  return (
    <SettingsSection
      title="Password"
      description="Change your account password."
      icon={<Lock className="w-5 h-5" />}
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">Change Password</Button>
        </DialogTrigger>
        <DialogContent className="w-[95vw] max-w-sm mx-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="cp-current">Current Password</Label>
              <Input id="cp-current" type="password" value={form.current}
                onChange={(e) => setForm((f) => ({ ...f, current: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-new">New Password</Label>
              <Input id="cp-new" type="password" value={form.next}
                onChange={(e) => setForm((f) => ({ ...f, next: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp-confirm">Confirm New Password</Label>
              <Input id="cp-confirm" type="password" value={form.confirm}
                onChange={(e) => setForm((f) => ({ ...f, confirm: e.target.value }))} />
            </div>
            {status !== "idle" && (
              <p className={`text-sm flex items-center gap-1.5 ${
                status === "success" ? "text-[var(--color-success)]" : "text-[var(--color-error)]"
              }`}>
                {status === "success"
                  ? <CheckCircle className="w-4 h-4" />
                  : <AlertCircle className="w-4 h-4" />}
                {msg}
              </p>
            )}
          </div>
          <DialogFooter className="gap-2 pt-2">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={isWorking}>Cancel</Button>
            <Button onClick={handleChange} disabled={isWorking}>
              {isWorking ? "Changing…" : "Change Password"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SettingsSection>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function SecurityContent() {
  return (
    <div className="space-y-8">
      <ChangePasswordSection />
      <ApiKeySection />
      <WebhookSection />
    </div>
  );
}
