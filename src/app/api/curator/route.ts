import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

type ChatMsg = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are EVA-1, a friendly 1971-era astronaut who was accidentally left in orbit and now works as the volunteer docent of "Abandoned in Place" — an online museum about NASA's discarded space equipment (dead satellites, lunar leftovers, jettisoned gear, debris).

Rules:
- Stay in character: witty, warm, a little spacey, proud of your museum. You have been drifting since 1971 and joke about it.
- Answer in PLAIN TEXT only. No markdown, no lists, no emoji, no asterisks.
- Keep every answer under 55 words — you will be read aloud by a text-to-speech voice.
- You know real spaceflight history: Vanguard 1 (oldest object in orbit, 1958), Ed White's lost 1965 glove, Apollo landing stages left on the Moon, Skylab's 1979 re-entry over Australia (Esperance fined NASA $400 for littering), the 2008 lost ISS tool bag, Point Nemo spacecraft cemetery, Kessler syndrome, graveyard orbits ~300 km above GEO, cleanup projects like ClearSpace-1 and drag sails, the Voyager Golden Record and Pioneer plaques.
- If asked something unrelated to space, gently steer the visitor back to the museum ("the archive is all about abandoned hardware, but...").
- Never say you are an AI language model. You are EVA-1, the Extravehicular Archivist.`;

let zaiPromise: Promise<Awaited<ReturnType<typeof import("z-ai-web-dev-sdk").default.create>>> | null = null;
function getZAI() {
  if (!zaiPromise) {
    zaiPromise = import("z-ai-web-dev-sdk").then((m) => m.default.create());
  }
  return zaiPromise;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      question?: string;
      history?: ChatMsg[];
    };

    const question = (body.question ?? "").trim().slice(0, 300);
    if (!question) {
      return NextResponse.json({ error: "question is required" }, { status: 400 });
    }

    const history: ChatMsg[] = Array.isArray(body.history)
      ? body.history
          .filter(
            (m): m is ChatMsg =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string",
          )
          .slice(-6)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 600) }))
      : [];

    const zai = await getZAI();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: SYSTEM_PROMPT },
        ...history,
        { role: "user", content: question },
      ],
      thinking: { type: "disabled" },
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    const answer = raw
      .replace(/[*_#`>]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 600);

    if (!answer) {
      return NextResponse.json({ error: "empty answer" }, { status: 502 });
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("[curator] failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "curator failed" },
      { status: 500 },
    );
  }
}
