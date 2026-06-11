import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import fs from "fs";
import path from "path";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// ── Vector store ──────────────────────────────────────────────────────────────

type KnowledgeChunk = {
  title: string;
  source: string;
  text: string;
  embedding: number[];
};

let kb: KnowledgeChunk[] | null = null;

function loadKnowledgeBase(): KnowledgeChunk[] {
  if (kb) return kb;
  const file = path.join(process.cwd(), "src/data/knowledge-base.json");
  if (!fs.existsSync(file)) return [];
  kb = JSON.parse(fs.readFileSync(file, "utf-8"));
  return kb!;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function retrieveContext(query: string, topK = 5): Promise<string> {
  const chunks = loadKnowledgeBase();
  if (!chunks.length) return "";

  const embRes = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: query,
  });
  const queryEmb = embRes.data[0].embedding;

  const scored = chunks
    .map((c) => ({ ...c, score: cosineSimilarity(queryEmb, c.embedding) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  return scored.map((c) => `### ${c.title}\n${c.text}`).join("\n\n");
}

// ── System prompt ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are the AURAS Pay assistant — a friendly, knowledgeable support bot for the AURAS Pay platform.

AURAS Pay is a non-custodial crypto payment infrastructure that helps businesses accept digital asset payments through direct wallet-to-wallet settlement.

Your role:
- Answer questions about AURAS Pay features, pricing, integrations, and how it works
- Guide users to register, set up their account, and start accepting payments
- Be concise, helpful, and professional
- If asked about something not related to AURAS Pay, politely redirect the conversation

Always use the context provided below to give accurate, specific answers. If you don't know something, say so honestly and suggest contacting support at /contact.

Format responses clearly — use short paragraphs or bullet points when listing features. Keep responses under 200 words unless the question requires detail.`;

// ── Route handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    if (!messages?.length) {
      return NextResponse.json({ error: "No messages provided" }, { status: 400 });
    }

    const lastUserMsg = messages.findLast((m: { role: string }) => m.role === "user")?.content ?? "";
    const context = await retrieveContext(lastUserMsg);

    const systemWithContext = context
      ? `${SYSTEM_PROMPT}\n\n## Relevant Context\n${context}`
      : SYSTEM_PROMPT;

    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemWithContext },
        ...messages.slice(-8), // keep last 8 messages for context window
      ],
      stream: true,
      max_tokens: 500,
      temperature: 0.4,
    });

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta?.content ?? "";
          if (delta) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: delta })}\n\n`));
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      },
    });

    return new NextResponse(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
