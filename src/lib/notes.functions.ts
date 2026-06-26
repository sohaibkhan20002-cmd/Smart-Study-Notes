import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import Groq from "groq-sdk";

const InputSchema = z.object({
  filename: z.string().min(1).max(255),
  mimeType: z.string().min(1).max(100),
  dataBase64: z.string().min(1),
  style: z.enum(["concise", "detailed", "flashcards"]).default("detailed"),
});

const styleInstructions: Record<string, string> = {
  concise: "Produce a CONCISE summary: key points only, brief bullets, max ~250 words.",
  detailed:
    "Produce DETAILED study notes: headings, sub-bullets, definitions, examples, and a short summary at the end.",
  flashcards:
    "Produce FLASHCARDS: 10-20 Q&A pairs formatted as `**Q:** ...\\n**A:** ...` separated by blank lines. Cover the most important concepts.",
};

export const generateNotes = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env.VITE_GROQ_API_KEY;
    if (!key) throw new Error("Missing VITE_GROQ_API_KEY");

    const groq = new Groq({ apiKey: key });

    const { choices } = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            "You are an expert study-notes generator for university students. Output clean, well-structured Markdown. Use clear headings (##, ###), bullets, and bold for key terms. Do not include preamble like 'Here are your notes'.",
        },
        {
          role: "user",
          content: `Generate study notes from the document named "${data.filename}". ${styleInstructions[data.style]}\n\nDocument content (base64): ${data.dataBase64.substring(0, 100)}...`,
        },
      ],
    });

    return { notes: choices[0]?.message?.content ?? "" };
  });