"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Check, Pencil, SendHorizonal, Tag, Trash2, X } from "lucide-react";
import type { RelicNoteDTO } from "@/lib/types";
import { SectionHeading } from "@/components/site/section-heading";

const TAG_COLORS = ["#d4a373", "#e9c46a", "#8ab17d", "#e76f51", "#f2cc8f", "#b08968"];

// Ownership ledger: the browser keeps the secret token it received when it
// pinned each note. No accounts, no logins — you can only touch your own.
const MY_KEY = "aip-relic-notes";

function loadMine(): Record<string, string> {
  try {
    const raw = localStorage.getItem(MY_KEY);
    if (!raw) return {};
    const arr = JSON.parse(raw) as { id?: string; token?: string }[];
    return Object.fromEntries(
      arr.filter((x) => typeof x?.id === "string" && typeof x?.token === "string").map((x) => [x.id, x.token]),
    );
  } catch {
    return {};
  }
}

type NoteCardProps = {
  note: RelicNoteDTO;
  index: number;
  ownerToken: string | null;
  onEdited: (note: RelicNoteDTO) => void;
  onRemoved: (id: string) => void;
};

function NoteCard({ note, index, ownerToken, onEdited, onRemoved }: NoteCardProps) {
  const color = TAG_COLORS[index % TAG_COLORS.length];
  const date = new Date(note.createdAt);
  const { toast } = useToast();

  const mine = ownerToken !== null;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(note.message);
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [removing, setRemoving] = useState(false);

  const saveEdit = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: note.id, token: ownerToken, message: draft }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not update the note");
      onEdited(json.note as RelicNoteDTO);
      setEditing(false);
      toast({
        title: "Note rewritten",
        description: "Your message for the future has been updated.",
      });
    } catch (err) {
      toast({
        title: "Could not update the note",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const removeNote = async () => {
    if (removing) return;
    setRemoving(true);
    try {
      const res = await fetch("/api/notes", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: note.id, token: ownerToken }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not delete the note");
      onRemoved(note.id);
      toast({
        title: "Note unpinned",
        description: "The message was taken back off the wall.",
      });
    } catch (err) {
      toast({
        title: "Could not delete the note",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setRemoving(false);
      setConfirming(false);
    }
  };

  return (
    <motion.figure
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ duration: 0.4, delay: (index % 8) * 0.04 }}
      className="relative rounded-lg border border-border/60 bg-card/80 p-4 pt-5 shadow-[0_2px_12px_rgba(0,0,0,0.25)]"
      style={{ borderTop: `3px solid ${color}` }}
    >
      <span
        className="absolute -top-2.5 left-1/2 h-5 w-14 -translate-x-1/2 rounded-sm opacity-70"
        style={{ backgroundColor: color, clipPath: "polygon(4% 0, 96% 6%, 100% 100%, 0% 94%)" }}
        aria-hidden="true"
      />

      {mine && !editing && (
        <div className="absolute right-2 top-2.5 flex items-center gap-1">
          {confirming ? (
            <>
              <button
                type="button"
                onClick={removeNote}
                disabled={removing}
                className="inline-flex items-center gap-1 rounded-md border border-[#e76f51]/60 bg-[#e76f51]/10 px-2 py-1 font-label text-[9px] uppercase tracking-wider text-[#e76f51] transition-colors hover:bg-[#e76f51]/20 disabled:opacity-50"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                {removing ? "unpinning…" : "unpin"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={removing}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border/60 text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:opacity-50"
                aria-label="Keep the note"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setDraft(note.message);
                  setEditing(true);
                }}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border/60 bg-background/60 text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                aria-label="Edit this note"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md border border-border/60 bg-background/60 text-muted-foreground transition-colors hover:border-[#e76f51]/60 hover:text-[#e76f51]"
                aria-label="Delete this note"
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      )}

      {editing ? (
        <div>
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={280}
            rows={4}
            className="resize-none border-primary/40 bg-background/70 text-[13px]"
            aria-label="Edit your note"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="font-label text-[9px] uppercase tracking-wider text-muted-foreground">
              {draft.length}/280
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditing(false)}
                disabled={saving}
                className="inline-flex items-center gap-1 rounded-md border border-border/60 px-2.5 py-1 font-label text-[9px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:opacity-50"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={saving || draft.trim().length < 4}
                className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 font-label text-[9px] uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                {saving ? "saving…" : "save"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <blockquote className="text-[13px] leading-relaxed text-foreground/90">
          &ldquo;{note.message}&rdquo;
        </blockquote>
      )}

      <figcaption className="mt-3 flex items-center justify-between gap-2">
        <span className="font-label text-[10px] uppercase tracking-widest text-primary/90">
          {note.name}
          {mine && <span className="ml-1.5 text-[8px] tracking-wider text-muted-foreground">· yours</span>}
        </span>
        <time className="font-label text-[9px] uppercase tracking-wider text-muted-foreground" dateTime={note.createdAt}>
          {date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </time>
      </figcaption>
    </motion.figure>
  );
}

export function RelicWall({ initialNotes }: { initialNotes: RelicNoteDTO[] }) {
  const [notes, setNotes] = useState<RelicNoteDTO[]>(initialNotes);
  const [mine, setMine] = useState<Record<string, string>>({});
  const mineLoadedRef = useRef(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  // restore ownership from this browser (deferred — keeps the effect free
  // of setState and the first render identical to the server's)
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      mineLoadedRef.current = true;
      setMine(loadMine());
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // persist ownership whenever it changes (only after the restore finished)
  useEffect(() => {
    if (!mineLoadedRef.current) return;
    try {
      localStorage.setItem(MY_KEY, JSON.stringify(Object.entries(mine).map(([id, token]) => ({ id, token }))));
    } catch {
      // storage unavailable — ownership simply lives in memory
    }
  }, [mine]);

  const onEdited = useCallback((updated: RelicNoteDTO) => {
    setNotes((n) => n.map((x) => (x.id === updated.id ? updated : x)));
  }, []);

  const onRemoved = useCallback((id: string) => {
    setNotes((n) => n.filter((x) => x.id !== id));
    setMine((m) => {
      const next = { ...m };
      delete next[id];
      return next;
    });
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not save the note");
      const note = json.note as RelicNoteDTO;
      setNotes((n) => [note, ...n]);
      if (typeof json.token === "string") {
        setMine((m) => ({ ...m, [note.id]: json.token }));
      }
      setMessage("");
      toast({
        title: "Note pinned to the wall",
        description: "Your message is now part of the archive — and it stays yours: edit or unpin it anytime.",
      });
    } catch (err) {
      toast({
        title: "Could not save the note",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="wall" aria-label="Community relic wall" className="py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="07"
          kicker="The Relic Wall"
          title="Leave a message for the future archaeologists"
          description="Someday, someone will stand where Eagle still stands. What should they know that we knew? Pin your note to the wall — it is stored in this archive's database, forever-ish. Notes pinned from your browser stay yours: rewrite or unpin them whenever you like."
        />

        <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
          <form
            onSubmit={submit}
            className="h-fit rounded-2xl border border-primary/25 bg-gradient-to-b from-primary/10 to-transparent p-6"
            aria-label="Write a note for the relic wall"
          >
            <div className="mb-4 flex items-center gap-2">
              <Tag className="h-4 w-4 text-primary" aria-hidden="true" />
              <h3 className="font-label text-[10px] uppercase tracking-widest text-primary">
                New note
              </h3>
            </div>
            <label htmlFor="note-name" className="mb-1.5 block font-label text-[10px] uppercase tracking-wider text-muted-foreground">
              Signed by (optional)
            </label>
            <Input
              id="note-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. A rocket engineer, 2026"
              maxLength={40}
              className="mb-4 border-border/70 bg-background/50"
            />
            <label htmlFor="note-message" className="mb-1.5 block font-label text-[10px] uppercase tracking-wider text-muted-foreground">
              Your message for the future
            </label>
            <Textarea
              id="note-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Dear future lunar archaeologist…"
              maxLength={280}
              rows={4}
              required
              className="resize-none border-border/70 bg-background/50"
            />
            <div className="mt-2 flex justify-between">
              <span className="font-label text-[9px] uppercase tracking-wider text-muted-foreground">
                {message.length}/280
              </span>
            </div>
            <Button
              type="submit"
              disabled={submitting || message.trim().length < 4}
              className="mt-4 w-full bg-primary font-label text-[10px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              {submitting ? "Pinning…" : "Pin it to the wall"}
              <SendHorizonal className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <p className="mt-3 text-[11px] leading-snug text-muted-foreground/80">
              No account needed — the wall remembers this browser, so only you will see
              the edit and unpin controls on your own notes.
            </p>
          </form>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <Badge variant="outline" className="border-border/70 font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                {notes.length} note{notes.length === 1 ? "" : "s"} on the wall
              </Badge>
            </div>
            <div className="grid max-h-[560px] gap-4 overflow-y-auto pr-2 sm:grid-cols-2 xl:grid-cols-3">
              {notes.map((n, i) => (
                <NoteCard
                  key={n.id}
                  note={n}
                  index={i}
                  ownerToken={mine[n.id] ?? null}
                  onEdited={onEdited}
                  onRemoved={onRemoved}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
