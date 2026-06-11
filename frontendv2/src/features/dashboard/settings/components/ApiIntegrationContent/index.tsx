"use client";

import {
  Key, Copy, Eye, EyeOff, RefreshCw, Trash2,
  Webhook, Play, CheckCircle2, XCircle, Loader2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import SettingsSection from "@/components/settings-section";
import { useApiIntegrationState } from "./hooks";

function MaskedValue({
  masked,
  plaintext,
  show,
  onToggle,
  onCopy,
}: {
  masked: string | null;
  plaintext: string | null;
  show: boolean;
  onToggle: () => void;
  onCopy: () => void;
}) {
  const display = plaintext && show ? plaintext : (masked ?? "••••••••••••••••••••••••");
  return (
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <code className="flex-1 font-mono text-xs text-[var(--color-text-secondary)] bg-[var(--color-bg-input)] border border-[var(--color-border-tertiary)] rounded-lg px-3 py-2 truncate">
        {display}
      </code>
      <button
        onClick={onToggle}
        className="p-1.5 rounded hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)] transition-colors"
        title={show ? "Hide" : "Show"}
      >
        {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
      <button
        onClick={onCopy}
        className="p-1.5 rounded hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)] transition-colors"
        title="Copy"
      >
        <Copy className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function ApiIntegrationContent() {
  const {
    apiKeyInfo, showApiKey, setShowApiKey, newApiKey,
    isGeneratingKey, handleGenerateApiKey, handleRevokeApiKey,
    webhookInfo, showWebhookSecret, setShowWebhookSecret, newWebhookSecret,
    isGeneratingSecret, handleGenerateWebhookSecret, handleRevokeWebhookSecret,
    copyToClipboard,
    ENDPOINTS, testingId, testResults, testEndpoint,
  } = useApiIntegrationState();

  return (
    <div className="space-y-8">
      {/* API Key */}
      <SettingsSection
        title="API Key"
        description="Use your API key to authenticate requests from your server."
        icon={<Key className="w-5 h-5" />}
      >
        {newApiKey && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Save this key now — it won&apos;t be shown again.</span>
          </div>
        )}

        {apiKeyInfo?.hasApiKey || newApiKey ? (
          <div className="space-y-3">
            <MaskedValue
              masked={apiKeyInfo?.apiKeyMasked ?? null}
              plaintext={newApiKey}
              show={showApiKey}
              onToggle={() => setShowApiKey((v) => !v)}
              onCopy={() => copyToClipboard(newApiKey ?? apiKeyInfo?.apiKeyMasked ?? "")}
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateApiKey}
                disabled={isGeneratingKey}
                className="flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRevokeApiKey}
                className="flex items-center gap-1.5 text-red-400 hover:text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Revoke
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-text-muted)]">No API key generated yet.</p>
            <Button
              onClick={handleGenerateApiKey}
              disabled={isGeneratingKey}
              className="flex items-center gap-1.5"
            >
              <Key className="w-4 h-4" />
              {isGeneratingKey ? "Generating…" : "Generate API Key"}
            </Button>
          </div>
        )}

        <div className="mt-4 space-y-2">
          <p className="text-[11px] text-[var(--color-text-muted)] uppercase tracking-wider">Usage</p>
          <code className="block text-xs bg-[var(--color-bg-input)] border border-[var(--color-border-tertiary)] rounded-lg p-3 text-[var(--color-text-secondary)]">
            {`Authorization: Bearer YOUR_API_KEY`}
          </code>
        </div>
      </SettingsSection>

      {/* Webhook Secret */}
      <SettingsSection
        title="Webhook Secret"
        description="Sign webhook payloads so your server can verify they came from AurasPay."
        icon={<Webhook className="w-5 h-5" />}
      >
        {newWebhookSecret && (
          <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>Save this secret now — it won&apos;t be shown again.</span>
          </div>
        )}

        {webhookInfo?.hasWebhookSecret || newWebhookSecret ? (
          <div className="space-y-3">
            <MaskedValue
              masked={webhookInfo?.webhookSecretMasked ?? null}
              plaintext={newWebhookSecret}
              show={showWebhookSecret}
              onToggle={() => setShowWebhookSecret((v) => !v)}
              onCopy={() => copyToClipboard(newWebhookSecret ?? webhookInfo?.webhookSecretMasked ?? "")}
            />
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleGenerateWebhookSecret}
                disabled={isGeneratingSecret}
                className="flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Regenerate
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRevokeWebhookSecret}
                className="flex items-center gap-1.5 text-red-400 hover:text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Revoke
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-text-muted)]">No webhook secret generated yet.</p>
            <Button
              onClick={handleGenerateWebhookSecret}
              disabled={isGeneratingSecret}
              className="flex items-center gap-1.5"
            >
              <Webhook className="w-4 h-4" />
              {isGeneratingSecret ? "Generating…" : "Generate Webhook Secret"}
            </Button>
          </div>
        )}
      </SettingsSection>

      {/* Live Endpoint Testing */}
      <SettingsSection
        title="Live API Testing"
        description="Test your API endpoints directly from the dashboard."
        icon={<Play className="w-5 h-5" />}
      >
        <div className="space-y-3">
          {ENDPOINTS.map((ep) => {
            const result = testResults[ep.id];
            return (
              <div
                key={ep.id}
                className="rounded-lg border border-[var(--color-border-primary)] bg-[var(--color-bg-secondary)] overflow-hidden"
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                    {ep.method}
                  </span>
                  <code className="flex-1 text-xs text-[var(--color-text-secondary)] font-mono truncate">
                    {ep.path}
                  </code>
                  <span className="text-xs text-[var(--color-text-muted)] hidden sm:block">{ep.name}</span>
                  <button
                    onClick={() => testEndpoint(ep.id)}
                    disabled={testingId === ep.id}
                    className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20 transition-colors disabled:opacity-50"
                  >
                    {testingId === ep.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Play className="w-3 h-3" />
                    )}
                    Run
                  </button>
                </div>

                {result && (
                  <div className="border-t border-[var(--color-border-primary)] px-4 py-3">
                    <div className="flex items-center gap-1.5 mb-2">
                      {result.success ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400" />
                      )}
                      <span className={`text-[11px] ${result.success ? "text-emerald-400" : "text-red-400"}`}>
                        {result.success ? "200 OK" : "Error"} · {new Date(result.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <pre className="text-[10px] text-[var(--color-text-muted)] bg-[var(--color-bg-primary)] rounded p-2 overflow-x-auto max-h-32">
                      {result.success
                        ? JSON.stringify(result.data, null, 2)
                        : result.error}
                    </pre>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SettingsSection>
    </div>
  );
}
