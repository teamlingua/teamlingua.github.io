// TeamLingua Check-in Reading Grader
// Primary: Meta muse-ember-1.1 (reasoning_effort: minimal)
// Fallback: DashScope qwen3.7-flash (enable_thinking: false)
import { createClient } from "npm:@supabase/supabase-js@2";

const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(SB_URL, SRK, { auth: { persistSession: false } });

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

const keyCache: Record<string, { v: string | null; t: number }> = {};
async function getSecret(name: string): Promise<string | null> {
  const env = Deno.env.get(name);
  if (env) return env;
  const c = keyCache[name];
  if (c && Date.now() - c.t < 5 * 60_000) return c.v;
  const { data } = await admin.rpc("qiqi_secret", { p_name: name });
  const v = typeof data === "string" && data.length > 10 ? data : null;
  keyCache[name] = { v, t: Date.now() };
  return v;
}

type Step = { model: string; provider: "muse" | "qwen" };
const STEPS: Step[] = [
  { model: "muse-ember-1.1", provider: "muse" },
  { model: "qwen3.7-flash", provider: "qwen" },
];

async function callModel(step: Step, prompt: string, timeoutMs: number, key: string): Promise<string> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    if (step.provider === "muse") {
      const r = await fetch("https://api.meta.ai/v1/chat/completions", {
        method: "POST",
        signal: ac.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: step.model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 600,
          temperature: 0.3,
          reasoning_effort: "minimal",
        }),
      });
      if (!r.ok) throw new Error(`http_${r.status}`);
      const j = await r.json();
      const t = String(j?.choices?.[0]?.message?.content || "").trim();
      if (!t) throw new Error("empty");
      return t;
    } else {
      const r = await fetch("https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions", {
        method: "POST",
        signal: ac.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model: step.model,
          messages: [{ role: "user", content: prompt }],
          max_tokens: 300,
          temperature: 0.3,
          enable_thinking: false,
        }),
      });
      if (!r.ok) throw new Error(`http_${r.status}`);
      const j = await r.json();
      const t = String(j?.choices?.[0]?.message?.content || "").trim();
      if (!t) throw new Error("empty");
      return t;
    }
  } finally {
    clearTimeout(timer);
  }
}

function parseGrade(raw: string): { score: number; feedback: string } | null {
  const sMatch = raw.match(/SCORE\s*[:：]\s*(\d{1,3})/i);
  const fMatch = raw.match(/FEEDBACK\s*[:：]\s*(.+)/is);
  if (!sMatch) return null;
  const score = Math.max(0, Math.min(100, parseInt(sMatch[1], 10)));
  let feedback = (fMatch ? fMatch[1] : "").trim().replace(/\s+/g, " ");
  if (feedback.length > 160) feedback = feedback.slice(0, 158) + "…";
  if (!feedback) feedback = score >= 60 ? "句子表达清楚，继续加油！" : "可以再完整一点，写出你对短文的看法。";
  return { score, feedback };
}

function aucklandToday(): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(new Date());
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ ok: false, reason: "method_not_allowed" }, 405);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ ok: false, reason: "not_authenticated" }, 401);

  const { data: userRes, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userRes?.user?.id) {
    return json({ ok: false, reason: "invalid_token" }, 401);
  }
  const uid = userRes.user.id;

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, reason: "bad_json" }, 400);
  }

  const articleId = String(body?.article_id || "").trim();
  const answers = Array.isArray(body?.answers) ? body.answers.map((x: unknown) => Number(x)) : [];
  const reflection = String(body?.reflection || "").trim().slice(0, 400);

  if (!articleId || answers.length !== 5 || !Array.isArray(body.answers) || body.answers.some((x: unknown) => !Number.isInteger(x) || (x as number) < 0 || (x as number) > 3)) {
    return json({ ok: false, reason: "invalid_input" }, 400);
  }

  const sentences = reflection.split(/[.!?]+(?:\s+|$)|[。！？]+|\n+/).map(x => x.trim()).filter(Boolean);
  if (sentences.length > 2) {
    return json({ ok: false, reason: "reflection_too_many_sentences", message: "请用英文写 1–2 句感想。" });
  }

  const engWords = reflection.match(/[A-Za-z][A-Za-z'-]*/g) || [];
  if (engWords.length < 4) {
    return json({
      ok: false,
      reason: "reflection_too_short",
      message: "请用英文写至少 4 个单词的一句话感想。",
    });
  }

  const { data: article, error: artErr } = await admin
    .from("ci_reading_articles")
    .select("id, level, title, body, questions")
    .eq("id", articleId)
    .single();

  if (artErr || !article) {
    return json({ ok: false, reason: "article_not_found" }, 404);
  }

  const qs = Array.isArray(article.questions) ? article.questions : [];
  if (qs.length !== 5) {
    return json({ ok: false, reason: "article_updated", message: "阅读内容已更新，请刷新页面后重试。" }, 409);
  }
  let correctCount = 0;
  for (let i = 0; i < 5; i++) {
    if (qs[i] && Number(qs[i].answer) === answers[i]) correctCount++;
  }

  const prompt = [
    "You are an encouraging English reading tutor for Chinese learners.",
    `Article Level: ${article.level}`,
    `Article Title: ${article.title}`,
    `Article Excerpt: ${String(article.body).slice(0, 6000)}`,
    `Student's 1–2 sentence English reflection: "${reflection}"`,
    "",
    "Grade the student's reflection from 0 to 100 based on: relevance to the article, basic clarity, and level-appropriate English. Be encouraging for A1/A2 learners (60+ passes if it is a genuine, relevant English sentence; <60 only if gibberish, unrelated, or not English).",
    "Output STRICTLY two lines and nothing else:",
    "SCORE: <integer 0-100>",
    "FEEDBACK: <1-2 concise sentences in Simplified Chinese praising what worked and giving at most one gentle English suggestion>",
  ].join("\n");

  let grade: { score: number; feedback: string } | null = null;
  let modelUsed = "fallback";

  for (const step of STEPS) {
    const keyName = step.provider === "muse" ? "MUSE_API_KEY" : "QWEN_API_KEY";
    const key = await getSecret(keyName);
    if (!key) continue;
    try {
      const raw = await callModel(step, prompt, 12000, key);
      const parsed = parseGrade(raw);
      if (parsed) {
        grade = parsed;
        modelUsed = step.model;
        break;
      }
    } catch (_) {
      // try next provider
    }
  }

  if (!grade) {
    const heuristicScore = engWords.length >= 6 ? 75 : 65;
    grade = {
      score: heuristicScore,
      feedback: "句子表达清晰，已记录你的英文感想，继续保持每天阅读！",
    };
  }

  const passed = correctCount >= 4 && grade.score >= 60;
  const today = aucklandToday();

  const { data: sub, error: subErr } = await admin
    .from("ci_reading_submissions")
    .insert({
      user_id: uid,
      article_id: article.id,
      day: today,
      answers,
      correct_count: correctCount,
      reflection,
      ai_score: grade.score,
      ai_feedback: grade.feedback,
      passed,
    })
    .select("id")
    .single();

  if (subErr) {
    return json({ ok: false, reason: "save_failed" }, 500);
  }

  return json({
    ok: true,
    submission_id: sub?.id,
    correct_count: correctCount,
    total_questions: 5,
    ai_score: grade.score,
    ai_feedback: grade.feedback,
    passed,
    model_used: modelUsed,
  });
});
