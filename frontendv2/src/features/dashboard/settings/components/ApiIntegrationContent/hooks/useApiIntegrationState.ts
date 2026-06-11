"use client";

import { useState, useEffect, useCallback } from "react";
import { authAPI, paymentsAPI } from "@/services/api";

interface KeyInfo {
  hasApiKey: boolean;
  apiKeyMasked: string | null;
  lastUsed?: string | null;
  createdAt?: string | null;
}

interface SecretInfo {
  hasWebhookSecret: boolean;
  webhookSecretMasked: string | null;
  createdAt?: string | null;
}

type TestResult = {
  success: boolean;
  data?: unknown;
  error?: string;
  timestamp: string;
};

const ENDPOINTS = [
  { id: "get-payments", name: "Get All Payments", method: "GET", path: "/api/payments" },
  { id: "get-balance", name: "Get Balance", method: "GET", path: "/api/payments/balance" },
  { id: "get-stats", name: "Get Stats", method: "GET", path: "/api/payments/stats" },
  { id: "get-supported-tokens", name: "Supported Tokens", method: "GET", path: "/api/payments/supported-tokens" },
];

export function useApiIntegrationState() {
  const [apiKeyInfo, setApiKeyInfo] = useState<KeyInfo | null>(null);
  const [showApiKey, setShowApiKey] = useState(false);
  const [newApiKey, setNewApiKey] = useState<string | null>(null);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);

  const [webhookInfo, setWebhookInfo] = useState<SecretInfo | null>(null);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [newWebhookSecret, setNewWebhookSecret] = useState<string | null>(null);
  const [isGeneratingSecret, setIsGeneratingSecret] = useState(false);

  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});

  const fetchApiKeyInfo = useCallback(async () => {
    try {
      const res = await authAPI.getApiKeyInfo();
      setApiKeyInfo(res.data.data);
    } catch { /* silent */ }
  }, []);

  const fetchWebhookInfo = useCallback(async () => {
    try {
      const res = await authAPI.getWebhookSecretInfo();
      setWebhookInfo(res.data.data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchApiKeyInfo();
    fetchWebhookInfo();
  }, [fetchApiKeyInfo, fetchWebhookInfo]);

  const handleGenerateApiKey = async () => {
    setIsGeneratingKey(true);
    try {
      const res = await authAPI.generateApiKey();
      setNewApiKey(res.data.data.apiKey);
      setShowApiKey(true);
      await fetchApiKeyInfo();
    } catch { /* silent */ } finally {
      setIsGeneratingKey(false);
    }
  };

  const handleRevokeApiKey = async () => {
    if (!confirm("Revoke API key? All integrations using it will stop working.")) return;
    try {
      await authAPI.revokeApiKey();
      setApiKeyInfo((prev) => prev ? { ...prev, hasApiKey: false, apiKeyMasked: null } : null);
      setNewApiKey(null);
      setShowApiKey(false);
    } catch { /* silent */ }
  };

  const handleGenerateWebhookSecret = async () => {
    setIsGeneratingSecret(true);
    try {
      const res = await authAPI.generateWebhookSecret();
      setNewWebhookSecret(res.data.data.webhookSecret);
      setShowWebhookSecret(true);
      await fetchWebhookInfo();
    } catch { /* silent */ } finally {
      setIsGeneratingSecret(false);
    }
  };

  const handleRevokeWebhookSecret = async () => {
    if (!confirm("Revoke webhook secret? Signature verification will stop working.")) return;
    try {
      await authAPI.revokeWebhookSecret();
      setWebhookInfo((prev) => prev ? { ...prev, hasWebhookSecret: false, webhookSecretMasked: null } : null);
      setNewWebhookSecret(null);
      setShowWebhookSecret(false);
    } catch { /* silent */ }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
  };

  const testEndpoint = async (id: string) => {
    setTestingId(id);
    try {
      let res;
      switch (id) {
        case "get-payments": res = await paymentsAPI.getPayments(); break;
        case "get-balance": res = await paymentsAPI.getBalance(); break;
        case "get-stats": res = await paymentsAPI.getStats(); break;
        case "get-supported-tokens": res = await paymentsAPI.getSupportedTokens(); break;
        default: throw new Error("Unknown endpoint");
      }
      setTestResults((prev) => ({
        ...prev,
        [id]: { success: true, data: res.data, timestamp: new Date().toISOString() },
      }));
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || (err as Error).message;
      setTestResults((prev) => ({
        ...prev,
        [id]: { success: false, error: msg, timestamp: new Date().toISOString() },
      }));
    } finally {
      setTestingId(null);
    }
  };

  return {
    apiKeyInfo, showApiKey, setShowApiKey, newApiKey,
    isGeneratingKey, handleGenerateApiKey, handleRevokeApiKey,
    webhookInfo, showWebhookSecret, setShowWebhookSecret, newWebhookSecret,
    isGeneratingSecret, handleGenerateWebhookSecret, handleRevokeWebhookSecret,
    copyToClipboard,
    ENDPOINTS, testingId, testResults, testEndpoint,
  };
}
