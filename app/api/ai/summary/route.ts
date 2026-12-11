import { currentUser } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groqApiKey = process.env.GROQ_API_KEY?.trim();
  if (!groqApiKey) {
    return Response.json(
      { error: "AI summary is unavailable because GROQ_API_KEY is missing." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    messages?: unknown;
  } | null;

  const messages = Array.isArray(body?.messages)
    ? body.messages.filter((m): m is string => typeof m === "string" && m.trim().length > 0)
    : [];

  if (messages.length === 0) {
    return Response.json(
      { summary: "No chat messages yet to summarize." },
      { status: 200 }
    );
  }

  const prompt = `You are an AI teaching assistant. 
  Summarize this tutoring session chat into:
  - Key topics discussed
  - Important points covered  
  - Action items for the student
  Be concise and structured.
  
  Chat messages:
  ${messages.join("\n")}`;

  const res = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
      }),
    }
  );

  if (!res.ok) {
    return Response.json(
      { error: "AI provider request failed." },
      { status: 502 }
    );
  }

  const data = (await res.json().catch(() => null)) as {
    choices?: Array<{ message?: { content?: string } }>;
  } | null;
  const summary =
    data?.choices?.[0]?.message?.content ?? "Could not generate summary.";
  return Response.json({ summary });
}
