"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Check,
  X,
  RotateCcw,
  Trophy,
  ChevronRight,
  Award,
  Download,
  Eye,
  Sparkles,
} from "lucide-react";
import type { QuizDTO } from "@/lib/types";
import { SectionHeading } from "@/components/site/section-heading";
import { downloadCertificate, renderCertificate } from "@/lib/certificate";

function fireConfetti() {
  void (async () => {
    const confetti = (await import("canvas-confetti")).default;
    const gold = ["#e9c46a", "#f2cc8f", "#d4a373", "#f6e3b4", "#e76f51"];
    confetti({
      particleCount: 120,
      spread: 75,
      origin: { y: 0.7 },
      colors: gold,
    });
    setTimeout(() => {
      confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.75 }, colors: gold });
      confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.75 }, colors: gold });
    }, 350);
  })();
}

function rankFor(score: number, total: number) {
  if (score === total) return { title: "Curator General", blurb: "Nothing gets past you." };
  if (score >= total - 2) return { title: "Senior Archivist", blurb: "The trash holds no secrets." };
  if (score >= total / 2) return { title: "Field Researcher", blurb: "Solid instincts, keep digging." };
  return { title: "Visitor Pass", blurb: "The junkyard surprised you. Welcome." };
}

export function Quiz({ questions, onOpenArtifact }: { questions: QuizDTO[]; onOpenArtifact: (slug: string) => void }) {
  const [started, setStarted] = useState(false);
  const [name, setName] = useState("");
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [showCert, setShowCert] = useState(false);
  const [certUrl, setCertUrl] = useState<string | null>(null);
  const celebratedRef = useRef(false);

  const q = questions[current];
  const total = questions.length;
  const progress = ((done ? total : current) / total) * 100;
  const rank = rankFor(score, total);

  const answer = (i: number) => {
    if (picked !== null || !q) return;
    setPicked(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (current + 1 >= total) {
      setDone(true);
      // Tell EVA-1 the exam results so he can react (and unlock his laurel).
      window.dispatchEvent(
        new CustomEvent("eva:quiz", { detail: { score, total } }),
      );
    } else {
      setCurrent((c) => c + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setCurrent(0);
    setPicked(null);
    setScore(0);
    setDone(false);
    setShowCert(false);
    celebratedRef.current = false;
  };

  // Celebrate great scores once.
  useEffect(() => {
    if (done && !celebratedRef.current && score / total >= 0.75) {
      celebratedRef.current = true;
      fireConfetti();
    }
  }, [done, score, total]);

  const openPreview = useCallback(() => {
    const url = renderCertificate({
      name,
      score,
      total,
      rank: rank.title,
    });
    setCertUrl(url);
    setShowCert(true);
  }, [name, score, total, rank.title]);

  const begin = () => {
    if (name.trim().length >= 2) setStarted(true);
  };

  return (
    <section id="quiz" aria-label="Interactive quiz" className="border-y border-border/60 bg-card/30 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          index="06"
          kicker="Trash or Treasure?"
          title="Prove you know your space junk"
          description="Questions drawn straight from the archive above. Every answer is sourced from the exhibit stories — no trick questions, only true ones. Score high and the archive issues you a personalised certificate."
        />

        <div className="mx-auto max-w-3xl">
          {!started ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="rounded-2xl border border-primary/25 bg-gradient-to-b from-primary/10 to-transparent p-8 text-center sm:p-10"
            >
              <Trophy className="mx-auto mb-4 h-10 w-10 text-primary" aria-hidden="true" />
              <h3 className="text-xl font-semibold">{total} questions. One archive. Your name in the records.</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Rank up from Visitor Pass to Curator General. Finish the quiz and we will print
                an official <span className="text-primary">Certificate of Space Archaeology</span> with
                your name and score — ready to download.
              </p>

              <form
                className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  begin();
                }}
              >
                <label htmlFor="quiz-name" className="sr-only">
                  Your full name
                </label>
                <Input
                  id="quiz-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name, e.g. Neil A. Armstrong"
                  maxLength={40}
                  autoComplete="name"
                  className="h-11 flex-1 border-border/70 bg-background/50 text-center sm:text-left"
                />
                <Button
                  type="submit"
                  disabled={name.trim().length < 2}
                  className="h-11 bg-primary font-label text-xs uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                >
                  Begin the quiz <ChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
              <p className="mt-3 font-label text-[9px] uppercase tracking-widest text-muted-foreground/80">
                Your name is printed on the certificate — spell it like you mean it
              </p>
            </motion.div>
          ) : done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card/70"
            >
              <div className="border-b border-border/60 bg-gradient-to-b from-primary/15 to-transparent p-10 text-center">
                <p className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  Final score — {name.trim()}
                </p>
                <p className="mt-2 text-6xl font-bold text-primary">
                  {score}
                  <span className="text-2xl text-muted-foreground">/{total}</span>
                </p>
                <h3 className="mt-3 text-lg font-semibold">{rank.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{rank.blurb}</p>
              </div>

              {/* Certificate reward strip */}
              <div className="flex flex-col items-center gap-4 p-8 text-center sm:flex-row sm:text-left">
                <span
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10"
                  aria-hidden="true"
                >
                  <Award className="h-7 w-7 text-primary" />
                </span>
                <div className="flex-1">
                  <h4 className="text-base font-semibold">Your certificate is ready for printing</h4>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                    A gilded, frame-worthy <span className="text-foreground/90">Certificate of Space
                    Archaeology</span> issued to <span className="text-primary">{name.trim()}</span> by
                    the Abandoned in Place archive — score, rank, seal and all.
                  </p>
                </div>
                <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto">
                  <Button
                    onClick={() => downloadCertificate({ name, score, total, rank: rank.title })}
                    className="bg-primary font-label text-[10px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                  >
                    <Download className="mr-1.5 h-3.5 w-3.5" /> Download PNG
                  </Button>
                  <Button
                    onClick={openPreview}
                    variant="outline"
                    className="border-border/70 font-label text-[10px] uppercase tracking-wider"
                  >
                    <Eye className="mr-1.5 h-3.5 w-3.5" /> Preview
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 border-t border-border/60 p-6">
                <Button
                  onClick={restart}
                  variant="ghost"
                  className="font-label text-[10px] uppercase tracking-wider text-muted-foreground"
                >
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Retake quiz
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-border/70 font-label text-[10px] uppercase tracking-wider"
                >
                  <a href="#exhibits">Back to the archive</a>
                </Button>
              </div>
            </motion.div>
          ) : q ? (
            <div className="rounded-2xl border border-border/70 bg-card/70 p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-4">
                <Badge variant="outline" className="border-primary/40 font-label text-[10px] uppercase tracking-widest text-primary">
                  Question {current + 1} / {total}
                </Badge>
                <span className="font-label text-[10px] uppercase tracking-widest text-muted-foreground">
                  Score {score}
                </span>
              </div>
              <Progress value={progress} className="mb-6 h-1.5 bg-secondary" aria-label="Quiz progress" />

              <AnimatePresence mode="wait">
                <motion.div
                  key={q.id}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="text-lg font-semibold leading-snug sm:text-xl">{q.prompt}</h3>

                  <div className="mt-6 grid gap-2.5">
                    {q.options.map((opt, i) => {
                      const isCorrect = i === q.answerIndex;
                      const isPicked = i === picked;
                      const showState = picked !== null;
                      return (
                        <button
                          key={i}
                          onClick={() => answer(i)}
                          disabled={picked !== null}
                          aria-label={`Option ${i + 1}: ${opt}`}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all ${
                            showState && isCorrect
                              ? "border-emerald-500/60 bg-emerald-500/10 text-foreground"
                              : showState && isPicked
                                ? "border-destructive/60 bg-destructive/10"
                                : "border-border/70 bg-background/40 hover:border-primary/50 hover:bg-accent"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span className="font-label text-[10px] text-muted-foreground">
                              {String.fromCharCode(65 + i)}
                            </span>
                            {opt}
                          </span>
                          {showState && isCorrect && (
                            <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                          )}
                          {showState && isPicked && !isCorrect && (
                            <X className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {picked !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-5 rounded-xl border border-border/60 bg-background/50 p-4"
                    >
                      <p className="text-[13px] leading-relaxed text-muted-foreground">
                        {q.explanation}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        {q.artifactSlug ? (
                          <button
                            onClick={() => onOpenArtifact(q.artifactSlug!)}
                            className="font-label text-[10px] uppercase tracking-wider text-primary hover:underline"
                          >
                            Read the related exhibit →
                          </button>
                        ) : (
                          <span />
                        )}
                        <Button
                          onClick={next}
                          size="sm"
                          className="bg-primary font-label text-[10px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
                        >
                          {current + 1 === total ? "See results" : "Next question"}
                          <ChevronRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          ) : null}
        </div>
      </div>

      {/* Certificate preview */}
      <Dialog open={showCert} onOpenChange={setShowCert}>
        <DialogContent className="max-w-[calc(100%-2rem)] p-3 sm:max-w-3xl sm:p-4" aria-describedby="cert-preview-desc">
          <DialogHeader className="sr-only">
            <DialogTitle>Certificate preview</DialogTitle>
            <DialogDescription id="cert-preview-desc">
              Certificate of Space Archaeology issued to {name.trim()} with a score of {score} out of {total}.
            </DialogDescription>
          </DialogHeader>
          {certUrl && (
            <div className="overflow-hidden rounded-lg border border-primary/30">
              <img
                src={certUrl}
                alt={`Certificate of Space Archaeology for ${name.trim()} — scored ${score} of ${total}`}
                className="h-auto w-full"
              />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-2">
            <p className="flex items-center gap-1.5 font-label text-[9px] uppercase tracking-widest text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              2000 × 1414 px · frame it, print it, orbit it
            </p>
            <Button
              onClick={() => downloadCertificate({ name, score, total, rank: rank.title })}
              className="bg-primary font-label text-[10px] uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" /> Download PNG
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
