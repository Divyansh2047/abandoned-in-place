import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { RelicNoteDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

function noteDTO(n: { id: string; name: string; message: string; createdAt: Date }): RelicNoteDTO {
  return {
    id: n.id,
    name: n.name,
    message: n.message,
    createdAt: n.createdAt.toISOString(),
  };
}

export async function GET() {
  try {
    const notes = await db.relicNote.findMany({
      orderBy: { createdAt: "desc" },
      take: 48,
    });
    return NextResponse.json({ notes: notes.map(noteDTO) });
  } catch (e) {
    console.error("GET /api/notes error:", e);
    return NextResponse.json({ error: "Failed to load notes" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const name = (body?.name ?? "").toString().trim();
    const message = (body?.message ?? "").toString().trim();

    if (!message || message.length < 4) {
      return NextResponse.json(
        { error: "Message must be at least 4 characters." },
        { status: 400 }
      );
    }
    if (message.length > 280) {
      return NextResponse.json(
        { error: "Message must be 280 characters or fewer." },
        { status: 400 }
      );
    }

    // The browser keeps this secret; it is the only key that may edit or
    // delete this note later — anonymous authorship, private ownership.
    const token = crypto.randomUUID();

    const note = await db.relicNote.create({
      data: {
        name: (name || "Anonymous").slice(0, 40),
        message,
        token,
      },
    });

    return NextResponse.json({
      note: noteDTO(note),
      token,
    });
  } catch (e) {
    console.error("POST /api/notes error:", e);
    return NextResponse.json({ error: "Failed to save note" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const id = (body?.id ?? "").toString();
    const token = (body?.token ?? "").toString();
    const message = (body?.message ?? "").toString().trim();

    if (!id || !token) {
      return NextResponse.json(
        { error: "Only notes pinned from this browser can be edited." },
        { status: 403 }
      );
    }
    if (!message || message.length < 4) {
      return NextResponse.json(
        { error: "Message must be at least 4 characters." },
        { status: 400 }
      );
    }
    if (message.length > 280) {
      return NextResponse.json(
        { error: "Message must be 280 characters or fewer." },
        { status: 400 }
      );
    }

    const existing = await db.relicNote.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "This note no longer exists." }, { status: 404 });
    }
    if (existing.token !== token) {
      return NextResponse.json(
        { error: "This note belongs to another browser." },
        { status: 403 }
      );
    }

    const note = await db.relicNote.update({ where: { id }, data: { message } });
    return NextResponse.json({ note: noteDTO(note) });
  } catch (e) {
    console.error("PATCH /api/notes error:", e);
    return NextResponse.json({ error: "Failed to update note" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const id = (body?.id ?? "").toString();
    const token = (body?.token ?? "").toString();

    if (!id || !token) {
      return NextResponse.json(
        { error: "Only notes pinned from this browser can be deleted." },
        { status: 403 }
      );
    }

    const existing = await db.relicNote.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "This note no longer exists." }, { status: 404 });
    }
    if (existing.token !== token) {
      return NextResponse.json(
        { error: "This note belongs to another browser." },
        { status: 403 }
      );
    }

    await db.relicNote.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/notes error:", e);
    return NextResponse.json({ error: "Failed to delete note" }, { status: 500 });
  }
}
