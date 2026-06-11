"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

// ── Constants ─────────────────────────────────────────────────────────────────
const BASE_URL = "https://auraspay.com/api/v1";

// ── Sidebar nav ───────────────────────────────────────────────────────────────
const NAV_GROUPS = [
  {
    label: "Getting Started",
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "authentication", label: "Authentication" },
      { id: "base-url", label: "Base URL & Versioning" },
      { id: "rate-limits", label: "Rate Limits" },
    ],
  },
  {
    label: "API Reference",
    items: [
      { id: "create-payment", label: "Create Payment Link", method: "POST" },
      { id: "get-payment", label: "Get Payment Link", method: "GET" },
      { id: "list-payments", label: "List Payment Links", method: "GET" },
      { id: "verify-payment", label: "Verify Payment", method: "POST" },
      { id: "get-account", label: "Get Account", method: "GET" },
      { id: "supported-tokens", label: "Supported Tokens", method: "GET" },
    ],
  },
  {
    label: "Guides",
    items: [
      { id: "webhooks", label: "Webhooks" },
      { id: "error-codes", label: "Error Codes" },
      { id: "code-examples", label: "Code Examples" },
      { id: "frontend-integration", label: "Frontend Integration" },
    ],
  },
];

// ── Shared UI helpers ─────────────────────────────────────────────────────────

function MethodBadge({ method }: { method: string }) {
  const s: Record<string, string> = {
    GET: "bg-[#3A7BD5]/15 text-[#3A7BD5] border border-[#3A7BD5]/40",
    POST: "bg-[#70DB80]/15 text-[#70DB80] border border-[#70DB80]/40",
    DELETE: "bg-red-500/15 text-red-400 border border-red-500/40",
  };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-mono font-bold tracking-wider ${s[method] ?? ""}`}>
      {method}
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
      className="flex items-center gap-1 text-[11px] text-[#AAAAAA] hover:text-white transition-colors"
    >
      {copied ? (
        <><svg className="w-3.5 h-3.5 text-[#70DB80]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg><span className="text-[#70DB80]">Copied!</span></>
      ) : (
        <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>Copy</>
      )}
    </button>
  );
}

function CodeBlock({ code, lang = "json" }: { code: string; lang?: string }) {
  return (
    <div className="rounded-xl border border-[#3E3E3E] overflow-hidden text-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-[#1B212A] border-b border-[#3E3E3E]">
        <span className="text-[11px] font-mono text-[#AAAAAA] uppercase tracking-wider">{lang}</span>
        <CopyButton text={code} />
      </div>
      <pre className="p-4 overflow-x-auto bg-[#0D1117]">
        <code className="font-mono text-[13px] leading-6 text-[#E6EDF3] whitespace-pre">{code}</code>
      </pre>
    </div>
  );
}

function SectionDivider() {
  return <hr className="border-[#3E3E3E] my-10" />;
}

function ParamTable({ rows }: { rows: { name: string; type: string; required?: boolean; description: string }[] }) {
  return (
    <div className="rounded-xl border border-[#3E3E3E] overflow-hidden mt-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#1B212A] border-b border-[#3E3E3E]">
            <th className="text-left px-4 py-3 text-[#AAAAAA] font-medium w-36">Parameter</th>
            <th className="text-left px-4 py-3 text-[#AAAAAA] font-medium w-28">Type</th>
            <th className="text-left px-4 py-3 text-[#AAAAAA] font-medium w-24">Required</th>
            <th className="text-left px-4 py-3 text-[#AAAAAA] font-medium">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} className={`border-b border-[#3E3E3E]/60 ${i % 2 === 0 ? "bg-[#111721]" : "bg-[#111721]/60"}`}>
              <td className="px-4 py-3"><code className="text-[#3A7BD5] text-[12px] font-mono bg-[#3A7BD5]/10 px-1.5 py-0.5 rounded">{r.name}</code></td>
              <td className="px-4 py-3"><code className="text-[#2E85FA] text-[12px] font-mono">{r.type}</code></td>
              <td className="px-4 py-3">
                {r.required
                  ? <span className="text-[11px] font-semibold text-[#70DB80] bg-[#70DB80]/10 border border-[#70DB80]/30 px-2 py-0.5 rounded-full">Required</span>
                  : <span className="text-[11px] text-[#AAAAAA]">Optional</span>}
              </td>
              <td className="px-4 py-3 text-[#AAAAAA] leading-relaxed">{r.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InfoBox({ type, children }: { type: "info" | "warning" | "tip"; children: React.ReactNode }) {
  const c = {
    info: { border: "border-[#3A7BD5]/40", bg: "bg-[#3A7BD5]/8", icon: "text-[#3A7BD5]", d: "M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
    warning: { border: "border-[#FDE44B]/40", bg: "bg-[#FDE44B]/8", icon: "text-[#FDE44B]", d: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" },
    tip: { border: "border-[#70DB80]/40", bg: "bg-[#70DB80]/8", icon: "text-[#70DB80]", d: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
  }[type];
  return (
    <div className={`flex gap-3 p-4 rounded-xl border ${c.border} ${c.bg} mt-4`}>
      <svg className={`w-5 h-5 flex-shrink-0 mt-0.5 ${c.icon}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d={c.d} /></svg>
      <div className="text-sm text-[#AAAAAA] leading-relaxed">{children}</div>
    </div>
  );
}

function ResponseExample({ title, status, statusText, code }: { title?: string; status: number; statusText: string; code: string }) {
  const color = status < 300 ? "text-[#70DB80]" : status < 500 ? "text-[#FDE44B]" : "text-red-400";
  return (
    <div className="mt-4">
      {title && <p className="text-xs font-medium text-[#AAAAAA] mb-1.5 uppercase tracking-wider">{title}</p>}
      <div className="rounded-xl border border-[#3E3E3E] overflow-hidden text-sm">
        <div className="flex items-center justify-between px-4 py-2 bg-[#1B212A] border-b border-[#3E3E3E]">
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-mono font-bold ${color}`}>{status}</span>
            <span className="text-[11px] text-[#AAAAAA]">{statusText}</span>
          </div>
          <CopyButton text={code} />
        </div>
        <pre className="p-4 overflow-x-auto bg-[#0D1117]">
          <code className="font-mono text-[13px] leading-6 text-[#E6EDF3] whitespace-pre">{code}</code>
        </pre>
      </div>
    </div>
  );
}

// ── Try It Panel ──────────────────────────────────────────────────────────────

interface Field {
  name: string;
  label: string;
  type: "text" | "number" | "select" | "textarea";
  placeholder?: string;
  options?: string[];
  required?: boolean;
  defaultValue?: string;
}

interface TryItConfig {
  method: "GET" | "POST";
  path: string; // e.g. "/v1/payment-links" or "/v1/payment-links/:id/verify"
  pathParams?: string[]; // names of path params that need substitution
  bodyFields?: Field[];
  queryFields?: Field[];
}

function TryItPanel({ config, apiKey, onApiKeyChange }: { config: TryItConfig; apiKey: string; onApiKeyChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pathValues, setPathValues] = useState<Record<string, string>>({});
  const [bodyValues, setBodyValues] = useState<Record<string, string>>({});
  const [queryValues, setQueryValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ status: number; body: string } | null>(null);

  const buildUrl = () => {
    let path = config.path;
    for (const p of config.pathParams ?? []) {
      path = path.replace(`:${p}`, encodeURIComponent(pathValues[p] ?? ""));
    }
    const params = new URLSearchParams();
    for (const f of config.queryFields ?? []) {
      if (queryValues[f.name]) params.set(f.name, queryValues[f.name]);
    }
    const qs = params.toString();
    return `https://auraspay.com/api${path}${qs ? `?${qs}` : ""}`;
  };

  const handleSend = async () => {
    if (!apiKey.trim()) { alert("Please enter your API key in the field above."); return; }
    setLoading(true);
    setResult(null);
    try {
      const url = buildUrl();
      const opts: RequestInit = {
        method: config.method,
        headers: { "Authorization": `Bearer ${apiKey.trim()}`, "Content-Type": "application/json" },
      };
      if (config.method === "POST" && config.bodyFields) {
        const body: Record<string, unknown> = {};
        for (const f of config.bodyFields) {
          const v = bodyValues[f.name];
          if (v !== undefined && v !== "") {
            body[f.name] = f.type === "number" ? Number(v) : v;
          }
        }
        opts.body = JSON.stringify(body);
      }
      const res = await fetch(url, opts);
      const text = await res.text();
      let pretty = text;
      try { pretty = JSON.stringify(JSON.parse(text), null, 2); } catch {}
      setResult({ status: res.status, body: pretty });
    } catch (e: unknown) {
      setResult({ status: 0, body: `Network error: ${e instanceof Error ? e.message : String(e)}` });
    } finally {
      setLoading(false);
    }
  };

  const statusColor = !result ? "" : result.status >= 200 && result.status < 300 ? "text-[#70DB80]" : result.status >= 400 ? "text-red-400" : "text-[#FDE44B]";

  return (
    <div className="mt-6 rounded-xl border border-[#3A7BD5]/30 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-3 bg-[#3A7BD5]/10 hover:bg-[#3A7BD5]/15 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-[#3A7BD5]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-[#3A7BD5] text-sm font-semibold">Try It</span>
          <span className="text-[#AAAAAA] text-xs">— test this endpoint live</span>
        </div>
        <svg className={`w-4 h-4 text-[#3A7BD5] transition-transform ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="p-5 bg-[#0D1117] space-y-4">
          {/* API Key */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-2">API Key</p>
            <div className="flex items-center gap-2">
              <svg className="w-3.5 h-3.5 text-[#3A7BD5] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
              <input
                type="password"
                value={apiKey}
                onChange={e => onApiKeyChange(e.target.value)}
                placeholder="Paste your API key here…"
                className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#3A7BD5] font-mono"
              />
              {apiKey && <span className="text-[11px] text-[#70DB80] flex-shrink-0">✓ Set</span>}
            </div>
          </div>

          {/* Path params */}
          {(config.pathParams ?? []).length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-2">Path Parameters</p>
              <div className="space-y-2">
                {config.pathParams!.map(p => (
                  <div key={p} className="flex items-center gap-3">
                    <label className="text-[12px] font-mono text-[#3A7BD5] w-32 flex-shrink-0">{p}</label>
                    <input
                      value={pathValues[p] ?? ""}
                      onChange={e => setPathValues(v => ({ ...v, [p]: e.target.value }))}
                      placeholder={`Enter ${p}`}
                      className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#3A7BD5] font-mono"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Query params */}
          {(config.queryFields ?? []).length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-2">Query Parameters</p>
              <div className="space-y-2">
                {config.queryFields!.map(f => (
                  <div key={f.name} className="flex items-center gap-3">
                    <label className="text-[12px] font-mono text-[#2E85FA] w-32 flex-shrink-0">{f.name}</label>
                    {f.type === "select" ? (
                      <select
                        value={queryValues[f.name] ?? ""}
                        onChange={e => setQueryValues(v => ({ ...v, [f.name]: e.target.value }))}
                        className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#3A7BD5]"
                      >
                        <option value="">— any —</option>
                        {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        type={f.type === "number" ? "number" : "text"}
                        value={queryValues[f.name] ?? ""}
                        onChange={e => setQueryValues(v => ({ ...v, [f.name]: e.target.value }))}
                        placeholder={f.placeholder ?? `${f.name}`}
                        className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#3A7BD5]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Body fields */}
          {(config.bodyFields ?? []).length > 0 && (
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-2">Request Body</p>
              <div className="space-y-2">
                {config.bodyFields!.map(f => (
                  <div key={f.name} className="flex items-start gap-3">
                    <label className="text-[12px] font-mono text-[#70DB80] w-32 flex-shrink-0 pt-1.5">
                      {f.name}{f.required && <span className="text-red-400 ml-0.5">*</span>}
                    </label>
                    {f.type === "select" ? (
                      <select
                        value={bodyValues[f.name] ?? f.defaultValue ?? ""}
                        onChange={e => setBodyValues(v => ({ ...v, [f.name]: e.target.value }))}
                        className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-[#3A7BD5]"
                      >
                        <option value="">— select —</option>
                        {f.options?.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : f.type === "textarea" ? (
                      <textarea
                        value={bodyValues[f.name] ?? f.defaultValue ?? ""}
                        onChange={e => setBodyValues(v => ({ ...v, [f.name]: e.target.value }))}
                        placeholder={f.placeholder}
                        rows={3}
                        className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#3A7BD5] font-mono resize-none"
                      />
                    ) : (
                      <input
                        type={f.type === "number" ? "number" : "text"}
                        value={bodyValues[f.name] ?? f.defaultValue ?? ""}
                        onChange={e => setBodyValues(v => ({ ...v, [f.name]: e.target.value }))}
                        placeholder={f.placeholder}
                        className="flex-1 bg-[#1B212A] border border-[#3E3E3E] rounded-lg px-3 py-1.5 text-sm text-white placeholder-[#555] focus:outline-none focus:border-[#3A7BD5]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request preview */}
          <div className="rounded-lg border border-[#3E3E3E] overflow-hidden">
            <div className="px-3 py-1.5 bg-[#1B212A] border-b border-[#3E3E3E]">
              <span className="text-[11px] text-[#AAAAAA] uppercase tracking-wider">Request URL</span>
            </div>
            <div className="px-3 py-2 font-mono text-[12px] text-[#E6EDF3] break-all">
              <span className={`font-bold mr-2 ${config.method === "POST" ? "text-[#70DB80]" : "text-[#3A7BD5]"}`}>{config.method}</span>
              {buildUrl()}
            </div>
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[#3A7BD5] text-white text-sm font-semibold hover:bg-[#3A7BD5]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Sending…</>
            ) : (
              <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>Send Request</>
            )}
          </button>

          {/* Response */}
          {result && (
            <div className="rounded-xl border border-[#3E3E3E] overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-2 bg-[#1B212A] border-b border-[#3E3E3E]">
                <span className={`text-[12px] font-mono font-bold ${statusColor}`}>{result.status || "ERR"}</span>
                <span className="text-[11px] text-[#AAAAAA]">Response</span>
                <div className="ml-auto"><CopyButton text={result.body} /></div>
              </div>
              <pre className="p-4 overflow-x-auto max-h-72 bg-[#0A0F14]">
                <code className="font-mono text-[12px] leading-5 text-[#E6EDF3] whitespace-pre">{result.body}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function ApiDocsPage() {
  const [activeSection, setActiveSection] = useState("introduction");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");

  useEffect(() => {
    document.title = "API Documentation — AURAS Pay";
    const saved = localStorage.getItem("auras_api_key_preview");
    if (saved) setApiKey(saved);
  }, []);

  const saveApiKey = (v: string) => {
    setApiKey(v);
    localStorage.setItem("auras_api_key_preview", v);
  };

  useEffect(() => {
    const ids = NAV_GROUPS.flatMap(g => g.items.map(i => i.id));
    const obs = new IntersectionObserver(
      entries => {
        const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis.length) setActiveSection(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    ids.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
    setMobileNavOpen(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#111721] text-[#AAAAAA] font-[Rethink_Sans,sans-serif]">

      {/* ── Hero ── */}
      <section className="relative pt-32 pb-14 overflow-hidden border-b border-[#3E3E3E]">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-[10%] top-1/2 w-[600px] h-[200px] bg-[#3A7BD5]/8 rounded-full blur-3xl -translate-y-1/2 rotate-12" />
          <div className="absolute right-[5%] top-1/3 w-[400px] h-[150px] bg-[#2E85FA]/6 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto xl:max-w-[1320px] px-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#3A7BD5]/30 bg-[#3A7BD5]/10 text-[#3A7BD5] text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#70DB80] animate-pulse" />
              REST API — v1
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">AURAS Pay API Documentation</h1>
            <p className="text-lg text-[#AAAAAA] leading-relaxed mb-8 max-w-2xl">
              Integrate crypto payment processing into your application. Accept SOL, ETH, BTC, TRX, BNB, USDC, and USDT with direct wallet-to-wallet settlement — no custodial intermediaries.
            </p>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => scrollTo("create-payment")} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[14px] bg-[#3A7BD5] text-white text-sm font-semibold hover:bg-[#3A7BD5]/90 transition-colors">
                Quick Start <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </button>
              <Link href="/register" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[14px] border border-[#3E3E3E] text-white text-sm font-semibold hover:bg-[#1B212A] transition-colors">Get API Key</Link>
            </div>
          </div>

          <div className="flex flex-wrap gap-8 mt-8 pt-8 border-t border-[#3E3E3E]">
            {[
              { label: "Base URL", value: "auraspay.com/api/v1" },
              { label: "Supported Networks", value: "5" },
              { label: "Rate Limit", value: "100 / 15 min" },
              { label: "Auth", value: "API Key" },
            ].map(s => (
              <div key={s.label}>
                <p className="text-lg font-bold text-white font-mono">{s.value}</p>
                <p className="text-xs text-[#AAAAAA] mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mobile nav ── */}
      <div className="lg:hidden sticky top-[70px] z-30 bg-[#111721] border-b border-[#3E3E3E] px-4 py-3">
        <button onClick={() => setMobileNavOpen(!mobileNavOpen)} className="flex items-center gap-2 text-sm text-white font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          {NAV_GROUPS.flatMap(g => g.items).find(i => i.id === activeSection)?.label ?? "Introduction"}
        </button>
        {mobileNavOpen && (
          <div className="absolute top-full left-0 right-0 bg-[#1B212A] border-b border-[#3E3E3E] p-4 space-y-1">
            {NAV_GROUPS.map(group => (
              <div key={group.label} className="mb-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-2">{group.label}</p>
                {group.items.map(item => (
                  <button key={item.id} onClick={() => scrollTo(item.id)} className={`flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-lg text-sm transition-colors ${activeSection === item.id ? "bg-[#3A7BD5]/15 text-[#3A7BD5]" : "text-[#AAAAAA] hover:text-white"}`}>
                    {"method" in item && <MethodBadge method={(item as { method: string }).method} />}
                    {item.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex container mx-auto xl:max-w-[1320px] px-4 gap-10">
        {/* ── Sidebar ── */}
        <aside className="hidden lg:block w-64 flex-shrink-0 py-10">
          <div className="sticky top-24 space-y-6">
            {NAV_GROUPS.map(group => (
              <div key={group.label}>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-3 px-2">{group.label}</p>
                <ul className="space-y-0.5">
                  {group.items.map(item => (
                    <li key={item.id}>
                      <button onClick={() => scrollTo(item.id)} className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-150 ${activeSection === item.id ? "bg-[#3A7BD5]/15 text-white border-l-2 border-[#3A7BD5] rounded-l-none pl-[10px]" : "text-[#AAAAAA] hover:text-white hover:bg-[#1B212A]"}`}>
                        {"method" in item && <MethodBadge method={(item as { method: string }).method} />}
                        <span className="leading-snug">{item.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="pt-4 border-t border-[#3E3E3E]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#AAAAAA] mb-3 px-2">Resources</p>
              <ul className="space-y-0.5">
                <li><Link href="/register" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#AAAAAA] hover:text-white hover:bg-[#1B212A] transition-colors"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>Get API Key</Link></li>
                <li><Link href="/contact" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#AAAAAA] hover:text-white hover:bg-[#1B212A] transition-colors"><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>Support</Link></li>
              </ul>
            </div>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="flex-1 min-w-0 py-10 max-w-3xl">

          {/* INTRODUCTION */}
          <section id="introduction" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Introduction</h2>
            <p className="leading-relaxed mb-4">The AURAS Pay API lets you programmatically create cryptocurrency payment links, track status, and receive real-time webhooks. Payments settle directly to your configured wallet — no funds pass through AURAS infrastructure.</p>
            <div className="grid sm:grid-cols-2 gap-4 mt-6">
              {[
                { icon: "M13 10V3L4 14h7v7l9-11h-7z", title: "Instant Settlement", desc: "Payments go directly to your wallet on-chain." },
                { icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z", title: "Non-Custodial", desc: "You hold your keys — AURAS never touches your funds." },
                { icon: "M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9", title: "Real-time Webhooks", desc: "Instant notifications for every payment event." },
                { icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z", title: "Multi-Chain", desc: "Solana, Ethereum, Bitcoin, Tron, BNB Smart Chain." },
              ].map(card => (
                <div key={card.title} className="p-5 rounded-xl border border-[#3E3E3E] bg-[#1B212A]">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-[#3A7BD5]/15 flex items-center justify-center flex-shrink-0">
                      <svg className="w-4 h-4 text-[#3A7BD5]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d={card.icon} /></svg>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{card.title}</h3>
                  </div>
                  <p className="text-sm text-[#AAAAAA] leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 p-5 rounded-xl border border-[#3E3E3E] bg-[#1B212A]">
              <p className="text-sm font-semibold text-white mb-3">Supported Networks & Tokens</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { network: "Solana", tokens: ["SOL", "USDC", "USDT"] },
                  { network: "Ethereum", tokens: ["ETH", "USDC", "USDT"] },
                  { network: "Bitcoin", tokens: ["BTC"] },
                  { network: "Tron", tokens: ["TRX", "USDT"] },
                  { network: "BNB Chain", tokens: ["BNB", "USDC", "USDT"] },
                ].map(({ network, tokens }) => (
                  <div key={network} className="p-3 rounded-lg border border-[#3E3E3E]/60 bg-[#111721]">
                    <p className="text-xs font-semibold text-white mb-1.5">{network}</p>
                    <div className="flex flex-wrap gap-1">
                      {tokens.map(t => <span key={t} className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#3A7BD5]/10 text-[#3A7BD5] border border-[#3A7BD5]/20">{t}</span>)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <SectionDivider />

          {/* AUTHENTICATION */}
          <section id="authentication" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Authentication</h2>
            <p className="leading-relaxed mb-4">All API requests require your API key. Get yours from the <Link href="/register" className="text-[#3A7BD5] hover:underline">AURAS Pay dashboard</Link> under Settings → API Keys.</p>
            <p className="text-sm text-[#AAAAAA] mb-3">Two accepted header formats:</p>
            <div className="space-y-3">
              <CodeBlock lang="http" code="Authorization: Bearer YOUR_API_KEY" />
              <div className="flex items-center gap-3 text-xs text-[#AAAAAA]"><hr className="flex-1 border-[#3E3E3E]" /><span>or</span><hr className="flex-1 border-[#3E3E3E]" /></div>
              <CodeBlock lang="http" code="X-API-Key: YOUR_API_KEY" />
            </div>
            <InfoBox type="warning">Never expose your API key in frontend JavaScript or public repositories. Always make API calls from your server using environment variables.</InfoBox>
            <ResponseExample title="401 — Missing or invalid key" status={401} statusText="Unauthorized" code={`{ "success": false, "error": "Invalid or missing API key" }`} />
          </section>

          <SectionDivider />

          {/* BASE URL */}
          <section id="base-url" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Base URL & Versioning</h2>
            <p className="leading-relaxed mb-4">All endpoints are prefixed with:</p>
            <CodeBlock lang="text" code="https://auraspay.com/api/v1" />
            <div className="mt-5 space-y-3">
              {[
                { title: "JSON Only", desc: <>All requests must include <code className="text-[#3A7BD5] text-[12px]">Content-Type: application/json</code>. All responses are JSON.</> },
                { title: "HTTPS Required", desc: "All API communication must use HTTPS." },
                { title: "camelCase Responses", desc: <>REST API responses use camelCase (e.g. <code className="text-[#3A7BD5] text-[12px]">publicId</code>, <code className="text-[#3A7BD5] text-[12px]">createdAt</code>). The <code className="text-[#3A7BD5] text-[12px]">account</code> object is an exception — it returns raw database fields in snake_case.</> },
              ].map(item => (
                <div key={item.title} className="flex items-start gap-3 p-4 rounded-xl border border-[#3E3E3E] bg-[#1B212A]">
                  <span className="text-[#70DB80] text-lg mt-0.5">✓</span>
                  <div><p className="text-sm font-medium text-white">{item.title}</p><p className="text-sm text-[#AAAAAA] mt-0.5">{item.desc}</p></div>
                </div>
              ))}
            </div>
          </section>

          <SectionDivider />

          {/* RATE LIMITS */}
          <section id="rate-limits" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Rate Limits</h2>
            <div className="rounded-xl border border-[#3E3E3E] overflow-hidden mt-4">
              <table className="w-full text-sm">
                <thead><tr className="bg-[#1B212A] border-b border-[#3E3E3E]"><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium">Limit</th><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium">Window</th><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium">Scope</th></tr></thead>
                <tbody><tr><td className="px-4 py-3 text-white font-mono font-semibold">100 requests</td><td className="px-4 py-3 text-[#AAAAAA]">15 minutes</td><td className="px-4 py-3 text-[#AAAAAA]">Per IP address</td></tr></tbody>
              </table>
            </div>
            <ResponseExample title="429 — Rate limit exceeded" status={429} statusText="Too Many Requests" code={`{ "success": false, "error": "Too many requests, please try again later" }`} />
          </section>

          <SectionDivider />

          {/* CREATE PAYMENT */}
          <section id="create-payment" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="POST" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/payment-links</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">Create Payment Link</h2>
            <p className="leading-relaxed mb-4">Creates a crypto payment link. Returns a shareable public URL and a QR-compatible payment URL. Consumes one credit per payment link.</p>
            <h3 className="text-base font-semibold text-white mt-6 mb-1">Request Body</h3>
            <ParamTable rows={[
              { name: "amount", type: "number", description: "Crypto amount to charge. Ignored if fiatAmount is provided. Must be > 0." },
              { name: "fiatAmount", type: "number", description: "Fiat amount to auto-convert to crypto via live exchange rates. Required if amount is omitted." },
              { name: "fiatCurrency", type: "string", description: "ISO fiat code. Required with fiatAmount. One of: USD, EUR, GBP, AED, JPY, CAD, AUD, SGD, INR." },
              { name: "currency", type: "string", description: 'Token: "SOL", "USDC", "USDT", "ETH", "BTC", "TRX", or "BNB".' },
              { name: "label", type: "string", required: true, description: "Payment label shown to the payer. Max 100 characters." },
              { name: "message", type: "string", description: "Additional message shown during checkout. Max 200 characters." },
              { name: "network", type: "string", description: '"solana", "ethereum", "bitcoin", "tron", or "bnb". Auto-detected from currency if omitted. For USDC/USDT you must specify the network — defaults to solana.' },
              { name: "reference", type: "string", description: "Your internal order ID. Returned as-is in all responses and webhook payloads. Max 100 characters." },
              { name: "webhookUrl", type: "string", description: "URL to receive payment event webhooks. HTTP and HTTPS accepted; HTTPS strongly recommended." },
            ]} />
            <InfoBox type="tip">Use <code className="text-white font-mono text-[12px]">fiatAmount</code> + <code className="text-white font-mono text-[12px]">fiatCurrency</code> to let AURAS handle conversion automatically. At least one of <code className="text-white font-mono text-[12px]">amount</code> or <code className="text-white font-mono text-[12px]">fiatAmount</code> is required.</InfoBox>
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl -X POST https://auraspay.com/api/v1/payment-links \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "fiatAmount": 99.00,
    "fiatCurrency": "USD",
    "currency": "SOL",
    "label": "Order #1042",
    "message": "Thanks for your purchase!",
    "reference": "order_1042",
    "webhookUrl": "https://yourstore.com/webhooks/auras"
  }'`} />
            <ResponseExample title="201 — Created" status={201} statusText="Created" code={`{
  "success": true,
  "message": "Payment link created successfully",
  "data": {
    "id": "5032daff-7f88-491f-b3c2-0a1234567890",
    "publicId": "pay_abc123def456",
    "publicUrl": "https://auraspay.com/pay/pay_abc123def456",
    "status": "PENDING",
    "amount": 0.4721,
    "currency": "SOL",
    "network": "solana",
    "label": "Order #1042",
    "message": "Thanks for your purchase!",
    "reference": "order_1042",
    "fiatAmount": 99.00,
    "fiatCurrency": "USD",
    "solanaPayUrl": "solana:GwXdMnY...?amount=0.4721&label=Order+%231042",
    "recipientWallet": "GwXdMnY7FqPkLrZs...",
    "webhookUrl": "https://yourstore.com/webhooks/auras",
    "createdViaApi": true,
    "createdAt": "2026-05-10T12:00:00.000Z",
    "updatedAt": "2026-05-10T12:00:00.000Z"
  }
}`} />
            <ResponseExample title="400 — Validation error" status={400} statusText="Bad Request" code={`{
  "success": false,
  "error": "Validation failed",
  "details": [{ "msg": "label is required", "param": "label" }]
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{
              method: "POST",
              path: "/v1/payment-links",
              bodyFields: [
                { name: "label", label: "label", type: "text", placeholder: "Order #1001", required: true },
                { name: "amount", label: "amount", type: "number", placeholder: "0.5" },
                { name: "fiatAmount", label: "fiatAmount", type: "number", placeholder: "99.00" },
                { name: "fiatCurrency", label: "fiatCurrency", type: "select", options: ["USD", "EUR", "GBP", "AED", "JPY", "CAD", "AUD", "SGD", "INR"], defaultValue: "USD" },
                { name: "currency", label: "currency", type: "select", options: ["SOL", "USDC", "USDT", "ETH", "BTC", "TRX", "BNB"], defaultValue: "SOL" },
                { name: "network", label: "network", type: "select", options: ["solana", "ethereum", "bitcoin", "tron", "bnb"] },
                { name: "message", label: "message", type: "text", placeholder: "Thanks for your purchase!" },
                { name: "reference", label: "reference", type: "text", placeholder: "order_1042" },
                { name: "webhookUrl", label: "webhookUrl", type: "text", placeholder: "https://yoursite.com/webhooks/auras" },
              ],
            }} />
          </section>

          <SectionDivider />

          {/* GET PAYMENT */}
          <section id="get-payment" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="GET" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/payment-links/:id</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">Get Payment Link</h2>
            <p className="leading-relaxed mb-4">Retrieves a single payment link by its UUID. Only returns links belonging to your API key.</p>
            <h3 className="text-base font-semibold text-white mt-6 mb-1">Path Parameter</h3>
            <ParamTable rows={[
              { name: ":id", type: "string", required: true, description: 'The UUID id from the create response (e.g. "5032daff-7f88-..."). The publicId (pay_xxx) does NOT work here.' },
            ]} />
            <InfoBox type="warning">Use the <code className="text-white font-mono text-[12px]">id</code> (UUID), not the <code className="text-white font-mono text-[12px]">publicId</code> (pay_xxx). Using a publicId returns 404.</InfoBox>
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl https://auraspay.com/api/v1/payment-links/5032daff-7f88-491f-b3c2-0a1234567890 \\
  -H "Authorization: Bearer YOUR_API_KEY"`} />
            <ResponseExample title="200 — OK" status={200} statusText="OK" code={`{
  "success": true,
  "data": {
    "id": "5032daff-7f88-491f-b3c2-0a1234567890",
    "publicId": "pay_abc123def456",
    "publicUrl": "https://auraspay.com/pay/pay_abc123def456",
    "status": "COMPLETED",
    "amount": 0.4721,
    "currency": "SOL",
    "network": "solana",
    "label": "Order #1042",
    "message": "Thanks for your purchase!",
    "reference": "order_1042",
    "recipientAddress": "GwXdMnY7FqPkLrZs...",
    "transactionSignature": "5KqF8h9vBzPmD3...",
    "transactionHash": "5KqF8h9vBzPmD3...",
    "fiatAmount": 99.00,
    "fiatCurrency": "USD",
    "webhookUrl": "https://yourstore.com/webhooks/auras",
    "verifiedAt": "2026-05-10T12:05:00.000Z",
    "createdAt": "2026-05-10T12:00:00.000Z",
    "updatedAt": "2026-05-10T12:05:00.000Z"
  }
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{
              method: "GET",
              path: "/v1/payment-links/:id",
              pathParams: ["id"],
            }} />
          </section>

          <SectionDivider />

          {/* LIST PAYMENTS */}
          <section id="list-payments" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="GET" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/payment-links</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">List Payment Links</h2>
            <p className="leading-relaxed mb-4">Returns a paginated list of your payment links, ordered by creation date (newest first).</p>
            <h3 className="text-base font-semibold text-white mt-6 mb-1">Query Parameters</h3>
            <ParamTable rows={[
              { name: "page", type: "integer", description: "Page number. Default: 1." },
              { name: "limit", type: "integer", description: "Results per page. Default: 10." },
              { name: "status", type: "string", description: 'Filter by status: "PENDING", "COMPLETED", "FAILED", or "EXPIRED".' },
              { name: "reference", type: "string", description: "Filter by your reference field. Partial match." },
              { name: "from_date", type: "string", description: "ISO 8601 date — return payments created on or after this date." },
              { name: "to_date", type: "string", description: "ISO 8601 date — return payments created on or before this date." },
            ]} />
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl "https://auraspay.com/api/v1/payment-links?status=COMPLETED&limit=20&page=1" \\
  -H "Authorization: Bearer YOUR_API_KEY"`} />
            <ResponseExample title="200 — OK" status={200} statusText="OK" code={`{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "5032daff-7f88-491f-b3c2-0a1234567890",
        "publicId": "pay_abc123def456",
        "publicUrl": "https://auraspay.com/pay/pay_abc123def456",
        "status": "COMPLETED",
        "amount": 0.4721,
        "currency": "SOL",
        "network": "solana",
        "label": "Order #1042",
        "message": "Thanks for your purchase!",
        "reference": "order_1042",
        "fiatAmount": 99.00,
        "fiatCurrency": "USD",
        "createdAt": "2026-05-10T12:00:00.000Z",
        "updatedAt": "2026-05-10T12:05:00.000Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalPayments": 95,
      "hasNextPage": true,
      "hasPreviousPage": false
    }
  }
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{
              method: "GET",
              path: "/v1/payment-links",
              queryFields: [
                { name: "page", label: "page", type: "number", placeholder: "1" },
                { name: "limit", label: "limit", type: "number", placeholder: "10" },
                { name: "status", label: "status", type: "select", options: ["PENDING", "COMPLETED", "FAILED", "EXPIRED"] },
                { name: "reference", label: "reference", type: "text", placeholder: "order_1042" },
                { name: "from_date", label: "from_date", type: "text", placeholder: "2026-01-01" },
                { name: "to_date", label: "to_date", type: "text", placeholder: "2026-12-31" },
              ],
            }} />
          </section>

          <SectionDivider />

          {/* VERIFY PAYMENT */}
          <section id="verify-payment" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="POST" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/payment-links/:id/verify</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">Verify Payment</h2>
            <p className="leading-relaxed mb-4">Manually triggers blockchain verification for a payment. Use for status polling when webhooks are unavailable. Solana transactions typically confirm within 10–30 seconds.</p>
            <ParamTable rows={[
              { name: ":id", type: "string", required: true, description: "The UUID id of the payment link to verify." },
            ]} />
            <InfoBox type="info">Webhooks are the recommended approach for production. Use this endpoint for polling in development or as a fallback.</InfoBox>
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl -X POST https://auraspay.com/api/v1/payment-links/5032daff-7f88-491f-b3c2-0a1234567890/verify \\
  -H "Authorization: Bearer YOUR_API_KEY"`} />
            <ResponseExample title="200 — Verified" status={200} statusText="OK" code={`{
  "success": true,
  "message": "Payment verified successfully",
  "data": {
    "id": "5032daff-7f88-491f-b3c2-0a1234567890",
    "status": "COMPLETED",
    "transactionSignature": "5KqF8h9vBzPmD3...",
    "verifiedAt": "2026-05-10T12:05:00.000Z"
  }
}`} />
            <ResponseExample title="200 — Still pending" status={200} statusText="OK" code={`{
  "success": false,
  "error": "Transaction not found on blockchain yet.",
  "hint": "It may take 10-30 seconds. Try again shortly."
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{
              method: "POST",
              path: "/v1/payment-links/:id/verify",
              pathParams: ["id"],
            }} />
          </section>

          <SectionDivider />

          {/* GET ACCOUNT */}
          <section id="get-account" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="GET" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/account</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">Get Account</h2>
            <p className="leading-relaxed mb-4">Returns profile info, credit balance, and usage statistics for the account associated with your API key.</p>
            <InfoBox type="warning">
              The <code className="text-white font-mono text-[12px]">account</code> object uses <strong className="text-white">snake_case</strong> field names (e.g. <code className="text-white font-mono text-[12px]">wallet_address</code>, <code className="text-white font-mono text-[12px]">transaction_credits</code>, <code className="text-white font-mono text-[12px]">created_at</code>). The nested <code className="text-white font-mono text-[12px]">usage</code> object uses camelCase.
            </InfoBox>
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl https://auraspay.com/api/v1/account \\
  -H "Authorization: Bearer YOUR_API_KEY"`} />
            <ResponseExample title="200 — OK" status={200} statusText="OK" code={`{
  "success": true,
  "data": {
    "account": {
      "id": "user-uuid-here",
      "email": "merchant@example.com",
      "wallet_address": "GwXdMnY7FqPkLrZs...",
      "transaction_credits": 850,
      "status": "ACTIVE",
      "created_at": "2025-01-15T08:00:00.000Z"
    },
    "usage": {
      "totalPayments": 120,
      "apiPayments": 95,
      "dashboardPayments": 25,
      "completedPayments": 108,
      "creditsRemaining": 850
    }
  }
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{ method: "GET", path: "/v1/account" }} />
          </section>

          <SectionDivider />

          {/* SUPPORTED TOKENS */}
          <section id="supported-tokens" className="scroll-mt-24">
            <div className="flex items-center gap-3 mb-2"><MethodBadge method="GET" /><code className="text-[#AAAAAA] text-sm font-mono">/api/v1/supported-tokens</code></div>
            <h2 className="text-2xl font-bold text-white mb-2">Supported Tokens</h2>
            <p className="leading-relaxed mb-4">Returns all supported networks and tokens including on-chain contract/mint addresses and decimals. Requires authentication.</p>
            <h3 className="text-base font-semibold text-white mt-6 mb-2">Example Request</h3>
            <CodeBlock lang="curl" code={`curl https://auraspay.com/api/v1/supported-tokens \\
  -H "Authorization: Bearer YOUR_API_KEY"`} />
            <ResponseExample title="200 — OK" status={200} statusText="OK" code={`{
  "success": true,
  "data": {
    "networks": {
      "solana":   { "name": "Solana",         "tokens": ["SOL", "USDC", "USDT"] },
      "ethereum": { "name": "Ethereum",        "tokens": ["ETH", "USDC", "USDT"] },
      "bitcoin":  { "name": "Bitcoin",         "tokens": ["BTC"] },
      "tron":     { "name": "Tron",            "tokens": ["TRX", "USDT"] },
      "bnb":      { "name": "BNB Smart Chain", "tokens": ["BNB", "USDC", "USDT"] }
    },
    "tokens": {
      "solana": [
        { "symbol": "SOL",  "name": "Solana",    "decimals": 9, "mint": null },
        { "symbol": "USDC", "name": "USD Coin",  "decimals": 6, "mint": "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v" },
        { "symbol": "USDT", "name": "Tether USD","decimals": 6, "mint": "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB" }
      ],
      "ethereum": [
        { "symbol": "ETH",  "name": "Ethereum",  "decimals": 18, "address": null },
        { "symbol": "USDC", "name": "USD Coin",  "decimals": 6,  "address": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48" },
        { "symbol": "USDT", "name": "Tether USD","decimals": 6,  "address": "0xdAC17F958D2ee523a2206206994597C13D831ec7" }
      ]
    }
  }
}`} />
            <TryItPanel apiKey={apiKey} onApiKeyChange={saveApiKey} config={{ method: "GET", path: "/v1/supported-tokens" }} />
          </section>

          <SectionDivider />

          {/* WEBHOOKS */}
          <section id="webhooks" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Webhooks</h2>
            <p className="leading-relaxed mb-4">AURAS Pay sends HTTP POST requests to your <code className="text-[#3A7BD5] bg-[#3A7BD5]/10 px-1.5 py-0.5 rounded text-sm">webhookUrl</code> when payment events occur.</p>
            <h3 className="text-base font-semibold text-white mt-6 mb-3">Event Types</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { event: "payment.created", desc: "Payment link was created via API." },
                { event: "payment.completed", desc: "Payment received and verified on-chain." },
                { event: "payment.failed", desc: "Payment attempt failed." },
                { event: "payment.expired", desc: "Payment link expired without completion." },
              ].map(({ event, desc }) => (
                <div key={event} className="flex items-start gap-3 p-4 rounded-xl border border-[#3E3E3E] bg-[#1B212A]">
                  <code className="text-[#3A7BD5] text-[12px] font-mono bg-[#3A7BD5]/10 px-2 py-1 rounded flex-shrink-0">{event}</code>
                  <p className="text-sm text-[#AAAAAA]">{desc}</p>
                </div>
              ))}
            </div>

            <h3 className="text-base font-semibold text-white mt-8 mb-2">Webhook Headers</h3>
            <ParamTable rows={[
              { name: "X-AURAS-Signature", type: "string", description: 'HMAC-SHA256 in format sha256=<hash>. Verify this before trusting the payload.' },
              { name: "X-AURAS-Event", type: "string", description: 'Event type e.g. "payment.completed".' },
              { name: "X-AURAS-Delivery", type: "string", description: "Unique UUID for this delivery attempt." },
              { name: "X-AURAS-Timestamp", type: "string", description: "ISO 8601 dispatch timestamp." },
            ]} />

            <h3 className="text-base font-semibold text-white mt-8 mb-2">Payload Structure</h3>
            <InfoBox type="warning">
              Webhook payloads use <strong className="text-white">snake_case</strong> field names (e.g. <code className="text-white font-mono text-[12px]">transaction_signature</code>, <code className="text-white font-mono text-[12px]">solana_pay_url</code>), unlike REST API responses which use camelCase.
            </InfoBox>
            <CodeBlock lang="json" code={`{
  "event_type": "payment.completed",
  "event_id": "uuid-of-this-event",
  "created_at": "2026-05-10T12:05:00.000Z",
  "data": {
    "payment": {
      "id": "5032daff-7f88-491f-b3c2-0a1234567890",
      "amount": 0.4721,
      "currency": "SOL",
      "label": "Order #1042",
      "message": "Thanks for your purchase!",
      "status": "COMPLETED",
      "solana_pay_url": "solana:GwXdMnY...?amount=0.4721",
      "reference": "order_1042",
      "transaction_signature": "5KqF8h9vBzPmD3...",
      "created_at": "2026-05-10T12:00:00.000Z",
      "completed_at": "2026-05-10T12:05:00.000Z"
    },
    "user": { "id": "user-uuid", "email": "merchant@example.com" }
  }
}`} />

            <h3 className="text-base font-semibold text-white mt-8 mb-2">Signature Verification</h3>
            <CodeBlock lang="javascript" code={`const crypto = require("crypto");

function verifyWebhook(rawBody, signature, secret) {
  const expected = "sha256=" + crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");
  return crypto.timingSafeEqual(
    Buffer.from(expected),
    Buffer.from(signature)
  );
}

app.post("/webhooks/auras", express.raw({ type: "application/json" }), (req, res) => {
  const sig = req.headers["x-auras-signature"];
  if (!verifyWebhook(req.body, sig, process.env.AURAS_WEBHOOK_SECRET)) {
    return res.status(401).send("Invalid signature");
  }
  const event = JSON.parse(req.body);
  if (event.event_type === "payment.completed") {
    const payment = event.data.payment; // snake_case!
    const orderId  = payment.reference;
    // fulfil your order using orderId
  }
  res.status(200).json({ received: true });
});`} />
            <h3 className="text-base font-semibold text-white mt-8 mb-2">Retry Policy</h3>
            <p className="text-sm text-[#AAAAAA] leading-relaxed">AURAS retries failed deliveries <strong className="text-white">3 times</strong> with delays of 1s, 2s, and 3s. Your endpoint must return a <code className="text-white font-mono text-[12px]">2xx</code> within 30 seconds to acknowledge receipt.</p>
          </section>

          <SectionDivider />

          {/* ERROR CODES */}
          <section id="error-codes" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Error Codes</h2>
            <p className="leading-relaxed mb-4">All error responses follow a consistent structure. Validation errors include a <code className="text-[#3A7BD5] bg-[#3A7BD5]/10 px-1.5 py-0.5 rounded text-sm">details</code> array.</p>
            <div className="rounded-xl border border-[#3E3E3E] overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="bg-[#1B212A] border-b border-[#3E3E3E]"><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium w-20">Status</th><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium w-32">Code</th><th className="text-left px-4 py-3 text-[#AAAAAA] font-medium">Meaning</th></tr></thead>
                <tbody>
                  {[
                    { s: "200", code: "OK", desc: "Request succeeded." },
                    { s: "201", code: "Created", desc: "Resource created successfully." },
                    { s: "400", code: "Bad Request", desc: "Validation failed or required fields missing. Check the details array." },
                    { s: "401", code: "Unauthorized", desc: "API key missing, invalid, or revoked." },
                    { s: "403", code: "Forbidden", desc: "Valid key but lacks permission (e.g. insufficient credits)." },
                    { s: "404", code: "Not Found", desc: "Resource not found or doesn't belong to your account." },
                    { s: "429", code: "Too Many Requests", desc: "Rate limit exceeded. Wait before retrying." },
                    { s: "500", code: "Server Error", desc: "Unexpected server error. Contact support if persistent." },
                  ].map((row, i) => (
                    <tr key={row.s} className={`border-b border-[#3E3E3E]/60 ${i % 2 === 0 ? "bg-[#111721]" : "bg-[#111721]/60"}`}>
                      <td className="px-4 py-3"><span className={`text-[12px] font-mono font-bold ${row.s.startsWith("2") ? "text-[#70DB80]" : row.s.startsWith("4") ? "text-[#FDE44B]" : "text-red-400"}`}>{row.s}</span></td>
                      <td className="px-4 py-3 text-white text-[12px] font-medium">{row.code}</td>
                      <td className="px-4 py-3 text-[#AAAAAA]">{row.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CodeBlock lang="json" code={`{
  "success": false,
  "error": "Human-readable error message",
  "details": [
    { "msg": "label is required", "param": "label" }
  ]
}`} />
          </section>

          <SectionDivider />

          {/* CODE EXAMPLES */}
          <section id="code-examples" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Code Examples</h2>
            <p className="leading-relaxed mb-6">Ready-to-use integration examples.</p>
            <CodeExamplesSection />
          </section>

          <SectionDivider />

          {/* FRONTEND INTEGRATION */}
          <section id="frontend-integration" className="scroll-mt-24">
            <h2 className="text-2xl font-bold text-white mb-2">Frontend Integration</h2>
            <p className="leading-relaxed mb-6">
              Embed the AURAS Pay checkout directly in your frontend using iframes, React components, React Native, Flutter, or Swift. The payment page lives at <code className="text-[#3A7BD5] bg-[#3A7BD5]/10 px-1.5 py-0.5 rounded text-sm">https://auraspay.com/pay/{"{publicId}"}</code> — create a payment link from your backend and pass the <code className="text-[#3A7BD5] bg-[#3A7BD5]/10 px-1.5 py-0.5 rounded text-sm">publicUrl</code> to your frontend.
            </p>
            <FrontendExamplesSection />
          </section>

          {/* Bottom CTA */}
          <div className="mt-16 p-8 rounded-2xl border border-[#3A7BD5]/20 bg-[#3A7BD5]/5 text-center">
            <h3 className="text-xl font-bold text-white mb-2">Ready to integrate?</h3>
            <p className="text-[#AAAAAA] mb-6">Create your free account and get your API key in seconds.</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3 rounded-[14px] bg-[#3A7BD5] text-white font-semibold hover:bg-[#3A7BD5]/90 transition-colors">Get Started Free</Link>
              <Link href="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-[14px] border border-[#3E3E3E] text-white font-semibold hover:bg-[#1B212A] transition-colors">Talk to Sales</Link>
            </div>
          </div>
          <div className="h-16" />
        </main>
      </div>
    </div>
  );
}

// ── Frontend Integration Examples ────────────────────────────────────────────

function FrontendExamplesSection() {
  type Tab = "iframe" | "react" | "react-native" | "flutter" | "swift";
  const [tab, setTab] = useState<Tab>("iframe");

  const tabs: { id: Tab; label: string; lang: string }[] = [
    { id: "iframe",        label: "iFrame",         lang: "html" },
    { id: "react",         label: "React",          lang: "jsx" },
    { id: "react-native",  label: "React Native",   lang: "jsx" },
    { id: "flutter",       label: "Flutter",        lang: "dart" },
    { id: "swift",         label: "Swift",          lang: "swift" },
  ];

  const examples: Record<Tab, string> = {
    iframe: `<!-- Step 1: Create a payment link from your backend and get the publicUrl -->
<!-- Step 2: Embed the checkout page in an iframe -->

<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Checkout</title>
  <style>
    .auras-checkout-wrapper {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.75);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    }
    .auras-checkout-frame {
      width: 100%;
      max-width: 480px;
      height: 680px;
      border: none;
      border-radius: 16px;
      box-shadow: 0 25px 60px rgba(0,0,0,0.5);
    }
  </style>
</head>
<body>

<button onclick="openCheckout()">Pay with Crypto</button>

<div id="checkout-modal" class="auras-checkout-wrapper" style="display:none;">
  <iframe
    id="auras-frame"
    class="auras-checkout-frame"
    allow="clipboard-write"
    title="AURAS Pay Checkout"
  ></iframe>
</div>

<script>
  // Call your backend to create the payment link first
  async function openCheckout() {
    const res = await fetch('/api/create-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 1042, total: 99.00 }),
    });
    const { publicUrl } = await res.json();

    document.getElementById('auras-frame').src = publicUrl;
    document.getElementById('checkout-modal').style.display = 'flex';
  }

  function closeCheckout() {
    document.getElementById('checkout-modal').style.display = 'none';
    document.getElementById('auras-frame').src = '';
  }

  // Listen for payment completion message from the iframe
  window.addEventListener('message', (event) => {
    if (event.origin !== 'https://auraspay.com') return;
    if (event.data?.type === 'PAYMENT_COMPLETED') {
      closeCheckout();
      alert('Payment confirmed! Transaction: ' + event.data.signature);
    }
  });
</script>
</body>
</html>`,

    react: `import { useState, useEffect, useCallback } from 'react';

// ── Hook: create payment link from your backend ──────────────────────────────
function useAurasPayment() {
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const createPayment = useCallback(async (order) => {
    setLoading(true);
    setError(null);
    try {
      // Your backend calls the AURAS API and returns the publicUrl
      const res = await fetch('/api/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      const data = await res.json();
      if (!data.publicUrl) throw new Error('No payment URL returned');
      setPaymentUrl(data.publicUrl);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { paymentUrl, loading, error, createPayment, clearPayment: () => setPaymentUrl(null) };
}

// ── Modal checkout component ─────────────────────────────────────────────────
function AurasCheckoutModal({ paymentUrl, onClose, onSuccess }) {
  useEffect(() => {
    const handler = (event) => {
      if (event.origin !== 'https://auraspay.com') return;
      if (event.data?.type === 'PAYMENT_COMPLETED') {
        onSuccess?.(event.data);
        onClose();
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onClose, onSuccess]);

  if (!paymentUrl) return null;

  return (
    <div
      className="fixed inset-0 bg-black/75 flex items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative w-full max-w-md mx-4">
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm"
        >
          ✕ Close
        </button>
        <iframe
          src={paymentUrl}
          className="w-full h-[680px] rounded-2xl border-0 shadow-2xl"
          allow="clipboard-write"
          title="AURAS Pay Checkout"
        />
      </div>
    </div>
  );
}

// ── Usage ─────────────────────────────────────────────────────────────────────
export default function CheckoutPage() {
  const { paymentUrl, loading, error, createPayment, clearPayment } = useAurasPayment();

  const handleBuy = () => {
    createPayment({ orderId: 1042, total: 99.00, currency: 'SOL' });
  };

  return (
    <div>
      <button onClick={handleBuy} disabled={loading}>
        {loading ? 'Creating payment…' : 'Pay $99 with Crypto'}
      </button>

      {error && <p className="text-red-500">{error}</p>}

      <AurasCheckoutModal
        paymentUrl={paymentUrl}
        onClose={clearPayment}
        onSuccess={(data) => console.log('Paid!', data.signature)}
      />
    </div>
  );
}`,

    "react-native": `import React, { useState, useRef, useCallback } from 'react';
import {
  Modal, View, TouchableOpacity, ActivityIndicator,
  Text, StyleSheet, SafeAreaView, StatusBar,
} from 'react-native';
import WebView from 'react-native-webview';

// Install: npm install react-native-webview

// ── Checkout Modal ────────────────────────────────────────────────────────────
function AurasCheckoutModal({ visible, paymentUrl, onClose, onSuccess, onError }) {
  const [loading, setLoading] = useState(true);

  const handleMessage = useCallback((event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'PAYMENT_COMPLETED') {
        onSuccess?.(data);
        onClose();
      }
    } catch {}
  }, [onSuccess, onClose]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Crypto Checkout</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* WebView */}
        <WebView
          source={{ uri: paymentUrl }}
          onMessage={handleMessage}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          onError={(e) => onError?.(e.nativeEvent.description)}
          javaScriptEnabled
          domStorageEnabled
          style={styles.webview}
        />

        {loading && (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color="#3A7BD5" />
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}

// ── Usage ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [checkoutUrl, setCheckoutUrl] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const startCheckout = async () => {
    // Your backend returns the AURAS publicUrl
    const res = await fetch('https://yourapi.com/create-payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: 1042, total: 99.00 }),
    });
    const { publicUrl } = await res.json();
    setCheckoutUrl(publicUrl);
    setModalVisible(true);
  };

  return (
    <View style={styles.screen}>
      <TouchableOpacity style={styles.payBtn} onPress={startCheckout}>
        <Text style={styles.payBtnText}>Pay $99 with Crypto</Text>
      </TouchableOpacity>

      <AurasCheckoutModal
        visible={modalVisible}
        paymentUrl={checkoutUrl}
        onClose={() => setModalVisible(false)}
        onSuccess={(data) => console.log('Payment confirmed:', data.signature)}
        onError={(msg) => console.error('WebView error:', msg)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen:      { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111721' },
  container:   { flex: 1, backgroundColor: '#111721' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#3E3E3E' },
  headerTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  closeBtn:    { padding: 8 },
  closeText:   { color: '#AAAAAA', fontSize: 16 },
  webview:     { flex: 1 },
  loader:      { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', backgroundColor: '#111721' },
  payBtn:      { backgroundColor: '#3A7BD5', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 14 },
  payBtnText:  { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});`,

    flutter: `import 'package:flutter/material.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:http/http.dart' as http;
import 'dart:convert';

// pubspec.yaml dependencies:
//   webview_flutter: ^4.0.0
//   http: ^1.0.0

// ── Create payment link from your backend ────────────────────────────────────
Future<String> createPaymentLink({
  required int orderId,
  required double total,
}) async {
  final response = await http.post(
    Uri.parse('https://yourapi.com/create-payment'),
    headers: {'Content-Type': 'application/json'},
    body: jsonEncode({'orderId': orderId, 'total': total}),
  );
  final data = jsonDecode(response.body);
  return data['publicUrl'] as String; // e.g. https://auraspay.com/pay/pay_xxx
}

// ── Checkout WebView Screen ──────────────────────────────────────────────────
class AurasCheckoutScreen extends StatefulWidget {
  final String paymentUrl;
  final VoidCallback? onPaymentComplete;

  const AurasCheckoutScreen({
    super.key,
    required this.paymentUrl,
    this.onPaymentComplete,
  });

  @override
  State<AurasCheckoutScreen> createState() => _AurasCheckoutScreenState();
}

class _AurasCheckoutScreenState extends State<AurasCheckoutScreen> {
  late final WebViewController _controller;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setNavigationDelegate(NavigationDelegate(
        onPageStarted: (_) => setState(() => _loading = true),
        onPageFinished: (_) => setState(() => _loading = false),
      ))
      ..addJavaScriptChannel(
        'AurasPayChannel',
        onMessageReceived: (msg) {
          final data = jsonDecode(msg.message);
          if (data['type'] == 'PAYMENT_COMPLETED') {
            widget.onPaymentComplete?.call();
            Navigator.of(context).pop();
          }
        },
      )
      ..loadRequest(Uri.parse(widget.paymentUrl));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF111721),
      appBar: AppBar(
        backgroundColor: const Color(0xFF1B212A),
        title: const Text('Crypto Checkout', style: TextStyle(color: Colors.white)),
        iconTheme: const IconThemeData(color: Colors.white),
        elevation: 0,
      ),
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_loading)
            const Center(
              child: CircularProgressIndicator(color: Color(0xFF3A7BD5)),
            ),
        ],
      ),
    );
  }
}

// ── Usage ─────────────────────────────────────────────────────────────────────
class CheckoutButton extends StatelessWidget {
  const CheckoutButton({super.key});

  Future<void> _startCheckout(BuildContext context) async {
    final url = await createPaymentLink(orderId: 1042, total: 99.00);
    if (!context.mounted) return;
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => AurasCheckoutScreen(
          paymentUrl: url,
          onPaymentComplete: () => debugPrint('Payment confirmed!'),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ElevatedButton(
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFF3A7BD5),
        padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 14),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
      onPressed: () => _startCheckout(context),
      child: const Text('Pay \$99 with Crypto',
          style: TextStyle(color: Colors.white, fontSize: 16)),
    );
  }
}`,

    swift: `import SwiftUI
import WebKit

// ── WKWebView wrapper for SwiftUI ─────────────────────────────────────────────
struct AurasWebView: UIViewRepresentable {
  let url: URL
  var onPaymentComplete: ((String?) -> Void)?

  func makeCoordinator() -> Coordinator { Coordinator(self) }

  func makeUIView(context: Context) -> WKWebView {
    let config = WKWebViewConfiguration()

    // Message handler to receive payment events from the page
    config.userContentController.add(context.coordinator, name: "aurasPayHandler")

    let webView = WKWebView(frame: .zero, configuration: config)
    webView.backgroundColor = UIColor(red: 0.07, green: 0.09, blue: 0.13, alpha: 1)
    webView.scrollView.backgroundColor = .clear
    webView.load(URLRequest(url: url))
    return webView
  }

  func updateUIView(_ webView: WKWebView, context: Context) {}

  class Coordinator: NSObject, WKScriptMessageHandler {
    let parent: AurasWebView
    init(_ parent: AurasWebView) { self.parent = parent }

    func userContentController(
      _ controller: WKUserContentController,
      didReceive message: WKScriptMessage
    ) {
      guard
        message.name == "aurasPayHandler",
        let body = message.body as? [String: Any],
        let type = body["type"] as? String,
        type == "PAYMENT_COMPLETED"
      else { return }

      let signature = body["signature"] as? String
      DispatchQueue.main.async {
        self.parent.onPaymentComplete?(signature)
      }
    }
  }
}

// ── Checkout sheet ────────────────────────────────────────────────────────────
struct AurasCheckoutSheet: View {
  let paymentUrl: String
  @Binding var isPresented: Bool
  var onSuccess: ((String?) -> Void)?

  var body: some View {
    NavigationStack {
      Group {
        if let url = URL(string: paymentUrl) {
          AurasWebView(url: url) { signature in
            onSuccess?(signature)
            isPresented = false
          }
        } else {
          ContentUnavailableView("Invalid URL", systemImage: "xmark.circle")
        }
      }
      .navigationTitle("Crypto Checkout")
      .navigationBarTitleDisplayMode(.inline)
      .toolbar {
        ToolbarItem(placement: .topBarLeading) {
          Button("Cancel") { isPresented = false }
            .foregroundStyle(.secondary)
        }
      }
    }
    .presentationDetents([.large])
    .presentationDragIndicatorVisibility: .visible
  }
}

// ── Usage ─────────────────────────────────────────────────────────────────────
struct ContentView: View {
  @State private var showCheckout = false
  @State private var paymentUrl   = ""
  @State private var isLoading    = false

  var body: some View {
    VStack(spacing: 20) {
      Button {
        Task { await startCheckout() }
      } label: {
        Label(
          isLoading ? "Creating payment…" : "Pay $99 with Crypto",
          systemImage: "bitcoinsign.circle.fill"
        )
        .frame(maxWidth: .infinity)
        .padding()
        .background(Color(hex: "#3A7BD5"))
        .foregroundStyle(.white)
        .clipShape(RoundedRectangle(cornerRadius: 14))
      }
      .disabled(isLoading)
    }
    .padding()
    .sheet(isPresented: $showCheckout) {
      AurasCheckoutSheet(paymentUrl: paymentUrl, isPresented: $showCheckout) { sig in
        print("Payment confirmed! Signature:", sig ?? "n/a")
      }
    }
  }

  func startCheckout() async {
    isLoading = true
    defer { isLoading = false }
    // Your backend creates the AURAS payment link and returns publicUrl
    guard let url = URL(string: "https://yourapi.com/create-payment") else { return }
    var req = URLRequest(url: url)
    req.httpMethod = "POST"
    req.setValue("application/json", forHTTPHeaderField: "Content-Type")
    req.httpBody = try? JSONEncoder().encode(["orderId": 1042, "total": 99.00])

    if let (data, _) = try? await URLSession.shared.data(for: req),
       let json = try? JSONDecoder().decode([String: String].self, from: data),
       let publicUrl = json["publicUrl"] {
      paymentUrl   = publicUrl
      showCheckout = true
    }
  }
}`,
  };

  return (
    <div>
      <InfoBox type="info">
        The payment page is fully hosted by AURAS Pay at <code className="text-white font-mono text-[12px]">auraspay.com/pay/{"{publicId}"}</code>. Your backend creates the link via the API; your frontend embeds or navigates to the returned <code className="text-white font-mono text-[12px]">publicUrl</code>. No sensitive keys ever touch the frontend.
      </InfoBox>

      <div className="flex flex-wrap gap-1 p-1 rounded-xl border border-[#3E3E3E] bg-[#1B212A] w-fit mt-5 mb-4">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${tab === t.id ? "bg-[#3A7BD5] text-white" : "text-[#AAAAAA] hover:text-white"}`}>
            {t.label}
          </button>
        ))}
      </div>

      <CodeBlock lang={tabs.find(t => t.id === tab)!.lang} code={examples[tab]} />

      {tab === "iframe" && (
        <InfoBox type="tip">
          For a modal overlay, set the iframe <code className="text-white font-mono text-[12px]">src</code> dynamically after creating the payment. Listen for a <code className="text-white font-mono text-[12px]">postMessage</code> event with <code className="text-white font-mono text-[12px]">type: "PAYMENT_COMPLETED"</code> to detect success.
        </InfoBox>
      )}
      {tab === "react-native" && (
        <InfoBox type="tip">
          Install the WebView package: <code className="text-white font-mono text-[12px]">npm install react-native-webview</code> then run <code className="text-white font-mono text-[12px]">cd ios && pod install</code>.
        </InfoBox>
      )}
      {tab === "flutter" && (
        <InfoBox type="tip">
          Add to <code className="text-white font-mono text-[12px]">pubspec.yaml</code>: <code className="text-white font-mono text-[12px]">webview_flutter: ^4.0.0</code> and <code className="text-white font-mono text-[12px]">http: ^1.0.0</code>, then run <code className="text-white font-mono text-[12px]">flutter pub get</code>.
        </InfoBox>
      )}
      {tab === "swift" && (
        <InfoBox type="tip">
          Requires iOS 16+. Add <code className="text-white font-mono text-[12px]">NSAppTransportSecurity</code> → <code className="text-white font-mono text-[12px]">NSAllowsArbitraryLoads: false</code> in Info.plist. Only <code className="text-white font-mono text-[12px]">auraspay.com</code> HTTPS is loaded.
        </InfoBox>
      )}
    </div>
  );
}

// ── Code Examples (language tabs) ─────────────────────────────────────────────

function CodeExamplesSection() {
  const [lang, setLang] = useState<"node" | "python" | "php">("node");
  const examples = {
    node: `const API_KEY = process.env.AURAS_API_KEY;
const BASE = "https://auraspay.com/api/v1";

async function createPayment(order) {
  const res = await fetch(\`\${BASE}/payment-links\`, {
    method: "POST",
    headers: {
      "Authorization": \`Bearer \${API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fiatAmount: order.total,
      fiatCurrency: "USD",
      currency: "SOL",
      label: \`Order #\${order.id}\`,
      message: \`Payment for \${order.email}\`,
      reference: String(order.id),
      webhookUrl: \`\${process.env.APP_URL}/webhooks/auras\`,
    }),
  });
  return res.json();
}

// Webhook handler (Express)
const crypto = require("crypto");

app.post("/webhooks/auras", express.raw({ type: "application/json" }), (req, res) => {
  const sig = req.headers["x-auras-signature"];
  const expected = "sha256=" + crypto
    .createHmac("sha256", process.env.AURAS_WEBHOOK_SECRET)
    .update(req.body).digest("hex");

  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) {
    return res.status(401).send("Bad signature");
  }
  const event = JSON.parse(req.body);
  if (event.event_type === "payment.completed") {
    const { reference } = event.data.payment; // snake_case
    // fulfil order by reference
  }
  res.json({ received: true });
});`,
    python: `import os, hmac, hashlib, json
from urllib.request import Request, urlopen

API_KEY = os.environ["AURAS_API_KEY"]
BASE    = "https://auraspay.com/api/v1"

def create_payment(order_id, total_usd, email):
    payload = json.dumps({
        "fiatAmount": total_usd,
        "fiatCurrency": "USD",
        "currency": "SOL",
        "label": f"Order #{order_id}",
        "message": f"Payment for {email}",
        "reference": str(order_id),
        "webhookUrl": f"{os.environ['APP_URL']}/webhooks/auras",
    }).encode()

    req = Request(
        f"{BASE}/payment-links",
        data=payload,
        headers={"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(req) as r:
        return json.loads(r.read())

# Flask webhook handler
from flask import Flask, request, jsonify

app = Flask(__name__)

@app.route("/webhooks/auras", methods=["POST"])
def webhook():
    sig    = request.headers.get("X-AURAS-Signature", "")
    secret = os.environ["AURAS_WEBHOOK_SECRET"].encode()
    body   = request.get_data()
    expected = "sha256=" + hmac.new(secret, body, hashlib.sha256).hexdigest()

    if not hmac.compare_digest(expected, sig):
        return jsonify({"error": "Bad signature"}), 401

    event = request.get_json()
    if event.get("event_type") == "payment.completed":
        payment = event["data"]["payment"]   # snake_case!
        order_id = payment.get("reference")
        # fulfil_order(order_id)

    return jsonify({"received": True})`,
    php: `<?php
define('AURAS_API_KEY', getenv('AURAS_API_KEY'));
define('AURAS_BASE',    'https://auraspay.com/api/v1');

function create_payment(int $order_id, float $total, string $email): array {
    $payload = json_encode([
        'fiatAmount'   => $total,
        'fiatCurrency' => 'USD',
        'currency'     => 'SOL',
        'label'        => "Order #{$order_id}",
        'message'      => "Payment for {$email}",
        'reference'    => (string)$order_id,
        'webhookUrl'   => getenv('APP_URL') . '/webhooks/auras',
    ]);
    $ch = curl_init(AURAS_BASE . '/payment-links');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $payload,
        CURLOPT_HTTPHEADER     => [
            'Authorization: Bearer ' . AURAS_API_KEY,
            'Content-Type: application/json',
        ],
    ]);
    $resp = curl_exec($ch); curl_close($ch);
    return json_decode($resp, true);
}

// Webhook handler
$body      = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_AURAS_SIGNATURE'] ?? '';
$expected  = 'sha256=' . hash_hmac('sha256', $body, getenv('AURAS_WEBHOOK_SECRET'));

if (!hash_equals($expected, $signature)) {
    http_response_code(401);
    echo json_encode(['error' => 'Bad signature']);
    exit;
}
$event = json_decode($body, true);
if ($event['event_type'] === 'payment.completed') {
    $payment  = $event['data']['payment']; // snake_case!
    $order_id = $payment['reference'];
    // update_order_status($order_id, 'PAID');
}
echo json_encode(['received' => true]);`,
  };

  return (
    <div>
      <div className="flex gap-1 p-1 rounded-xl border border-[#3E3E3E] bg-[#1B212A] w-fit mb-4">
        {(["node", "python", "php"] as const).map(l => (
          <button key={l} onClick={() => setLang(l)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${lang === l ? "bg-[#3A7BD5] text-white" : "text-[#AAAAAA] hover:text-white"}`}>
            {{ node: "Node.js", python: "Python", php: "PHP" }[l]}
          </button>
        ))}
      </div>
      <CodeBlock lang={{ node: "javascript", python: "python", php: "php" }[lang]} code={examples[lang]} />
    </div>
  );
}
