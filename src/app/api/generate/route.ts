import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();

    const prompt = `You are an expert PR and communications consultant. Generate a comprehensive, professional AI Press Kit for:

Company: ${inputs.company_name || "Not specified"}
Industry: ${inputs.industry || "Not specified"}
Key Products/Services: ${inputs.key_products || "Not specified"}
Media Contact: ${inputs.media_contacts || "Not specified"}
Founded: ${inputs.founded_year || "Not specified"}
Headquarters: ${inputs.headquarters || "Not specified"}
Employees: ${inputs.employee_count || "Not specified"}
Key Milestones: ${inputs.key_milestones || "Not specified"}

Please generate a complete press kit including ALL of the following sections:

1. EXECUTIVE BIOGRAPHY — A compelling 150-word biography of the company founder/CEO with background, vision, and notable achievements

2. COMPANY BIOGRAPHY — A polished 200-word company overview suitable for media

3. KEY MESSAGES — 5 core messages that define what the company stands for and why it matters (use the "Message | Proof" format)

4. MEDIA BOILERPLATE — A standard "About" paragraph (100-150 words) for use in articles and press releases

5. KEY FACTS & STATISTICS — 5-8 bullet point facts about the company (funding, customers, growth, etc.)

6. EVENT KIT — Checklist for press events including: setup requirements, press kit contents, spokesperson briefing tips, Q&A prep

7. FREQUENTLY ASKED QUESTIONS (FAQ) — 8-10 thoughtful Q&As covering: what the company does, the problem it solves, market opportunity, competitive differentiation, team background, plans for expansion

8. TALKING POINTS — 10 bullet point talking points for media interactions

Format each section with clear headers and professional language suitable for journalists and media professionals.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 3000 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `API error: ${response.status} - ${err}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No output generated." });
  } catch (err: unknown) {
    console.error("Press kit error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
