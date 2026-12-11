import { currentUser } from "@clerk/nextjs/server";

type ChatHistoryItem = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const groqApiKey = process.env.GROQ_API_KEY?.trim();
  if (!groqApiKey) {
    return Response.json(
      { error: "AI assistant is unavailable because GROQ_API_KEY is missing." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    message?: unknown;
    history?: unknown;
    sessionContext?: unknown;
  } | null;

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return Response.json({ error: "Message is required." }, { status: 400 });
  }

  const history: ChatHistoryItem[] = Array.isArray(body?.history)
    ? body.history.filter(
        (item): item is ChatHistoryItem =>
          Boolean(item) &&
          typeof item === "object" &&
          ("role" in item && (item.role === "user" || item.role === "assistant")) &&
          "content" in item &&
          typeof item.content === "string"
      )
    : [];

  const sessionContext =
    typeof body?.sessionContext === "string" && body.sessionContext.trim()
      ? body.sessionContext.trim()
      : "Live tutoring session";

  const systemPrompt = `You are an AI teaching assistant 
  inside a live tutoring session on Clario. 
  You help students understand concepts, answer questions,
  and support the teacher. 
  Be concise, friendly, and educational.
  Session context: ${sessionContext}`;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history.slice(-20),
    { role: "user", content: message },
  ];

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
        messages,
        max_tokens: 1000,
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
  const reply =
    data?.choices?.[0]?.message?.content ?? "Sorry, I could not respond right now.";
  return Response.json({ reply });
}
