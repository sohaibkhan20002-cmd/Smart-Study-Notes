import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useMemo, useRef, useState } from "react";
import {
  BookOpenText,
  Copy,
  Download,
  FileText,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { generateNotes } from "@/lib/notes.functions";
import { renderMarkdown } from "@/lib/markdown";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "StudyPilot — AI study notes from your PDFs" },
      {
        name: "description",
        content:
          "Upload any lecture PDF and instantly generate clean, structured study notes, summaries, or flashcards with AI.",
      },
      { property: "og:title", content: "StudyPilot — AI study notes from your PDFs" },
      {
        property: "og:description",
        content:
          "Upload any lecture PDF and instantly generate clean, structured study notes, summaries, or flashcards with AI.",
      },
    ],
  }),
  component: Dashboard,
});

type NoteStyle = "concise" | "detailed" | "flashcards";

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function Dashboard() {
  const generate = useServerFn(generateNotes);
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [style, setStyle] = useState<NoteStyle>("detailed");
  const [dragOver, setDragOver] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const renderedNotes = useMemo(() => (notes ? renderMarkdown(notes) : ""), [notes]);

  const handleFiles = useCallback((list: FileList | null) => {
    setError(null);
    const f = list?.[0];
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("File is too large. Max size is 15 MB.");
      return;
    }
    setFile(f);
    setNotes(null);
  }, []);

  const onGenerate = async () => {
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    setNotes(null);
    try {
      const dataBase64 = await fileToBase64(file);
      const res = await generate({
        data: {
          filename: file.name,
          mimeType: file.type || "application/pdf",
          dataBase64,
          style,
        },
      });
      setNotes(res.notes);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong.";
      setError(
        msg.includes("429")
          ? "Rate limit reached. Please wait a moment and try again."
          : msg.includes("402")
            ? "AI credits exhausted. Please add credits to continue."
            : msg,
      );
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!notes) return;
    await navigator.clipboard.writeText(notes);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const download = () => {
    if (!notes || !file) return;
    const blob = new Blob([notes], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name.replace(/\.pdf$/i, "") + ".notes.md";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Decorative gradient mesh */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-mesh opacity-80" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-gradient-to-b from-primary/5 to-transparent" />

      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-primary shadow-glow">
            <BookOpenText className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight">StudyPilot</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/export-zip"
            download="studypilot-frontend.zip"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur transition hover:border-primary/60 hover:bg-primary/5"
            title="Download the full frontend source as a ZIP"
          >
            <Download className="h-3.5 w-3.5 text-primary" />
            Export ZIP
          </a>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur sm:flex">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Powered by Lovable AI
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        {/* Hero */}
        <section className="mb-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Sparkles className="h-3 w-3" />
            For students who study smarter
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
            Turn any PDF into{" "}
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              clear study notes
            </span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Drop a lecture slide deck, textbook chapter, or research paper. Get structured notes,
            quick summaries, or flashcards in seconds.
          </p>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          {/* Upload card */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-elegant sm:p-6">
            <h2 className="font-display text-lg font-semibold">Upload</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              PDFs up to 15 MB. Your file is sent securely for processing.
            </p>

            {/* Dropzone */}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFiles(e.dataTransfer.files);
              }}
              className={cn(
                "mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition",
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/40 hover:border-primary/60 hover:bg-primary/5",
              )}
            >
              <input
                ref={inputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                onChange={(e) => handleFiles(e.target.files)}
              />
              <div className="grid h-12 w-12 place-items-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                Drag &amp; drop your PDF here
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                or <span className="font-medium text-primary">click to browse</span>
              </p>
            </label>

            {/* Selected file */}
            {file && (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setNotes(null);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-label="Remove file"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Style picker */}
            <div className="mt-5">
              <p className="mb-2 text-sm font-medium">Note style</p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "concise", label: "Concise" },
                    { id: "detailed", label: "Detailed" },
                    { id: "flashcards", label: "Flashcards" },
                  ] as { id: NoteStyle; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStyle(opt.id)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-medium transition",
                      style === opt.id
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}

            <button
              type="button"
              onClick={onGenerate}
              disabled={!file || loading}
              className={cn(
                "mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition",
                "shadow-glow hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating notes…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate AI Notes
                </>
              )}
            </button>
          </section>

          {/* Notes output */}
          <section className="rounded-2xl border border-border bg-card p-5 shadow-elegant sm:p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <div className="min-w-0">
                <h2 className="truncate font-display text-lg font-semibold">Your notes</h2>
                <p className="truncate text-sm text-muted-foreground">
                  {notes
                    ? "AI-generated study notes"
                    : "Output appears here after generation"}
                </p>
              </div>
              {notes && (
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={copy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    onClick={download}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                  >
                    Download .md
                  </button>
                </div>
              )}
            </div>

            <div className="mt-5 min-h-[420px] rounded-xl border border-border bg-background/60 p-5">
              {loading ? (
                <LoadingState />
              ) : notes ? (
                <article
                  className="prose-notes max-w-none text-sm sm:text-[15px]"
                  dangerouslySetInnerHTML={{ __html: renderedNotes }}
                />
              ) : (
                <EmptyState hasFile={!!file} />
              )}
            </div>
          </section>
        </div>

        {/* Footer hints */}
        <section className="mt-12 grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Save hours",
              desc: "Skip re-reading 80-page slide decks. Get the essentials in seconds.",
            },
            {
              title: "Exam ready",
              desc: "Switch to flashcards for active recall right before your test.",
            },
            {
              title: "Any subject",
              desc: "Works for STEM, humanities, law, medicine — anything in a PDF.",
            },
          ].map((c) => (
            <div
              key={c.title}
              className="rounded-xl border border-border bg-card/60 p-4 backdrop-blur"
            >
              <p className="font-display font-semibold">{c.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

function EmptyState({ hasFile }: { hasFile: boolean }) {
  return (
    <div className="flex h-full min-h-[380px] flex-col items-center justify-center text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent">
        <BookOpenText className="h-7 w-7 text-primary" />
      </div>
      <p className="mt-4 max-w-sm text-sm text-muted-foreground">
        {hasFile
          ? "Pick a note style and hit Generate to see your notes appear here."
          : "Upload a PDF on the left to get started. Your structured notes will appear right here."}
      </p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm text-primary">
        <Loader2 className="h-4 w-4 animate-spin" />
        Reading your document and writing notes…
      </div>
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="h-3 animate-pulse rounded-full bg-muted"
          style={{ width: `${60 + ((i * 17) % 35)}%` }}
        />
      ))}
    </div>
  );
}
