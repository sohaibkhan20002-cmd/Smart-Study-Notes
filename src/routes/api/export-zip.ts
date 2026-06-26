import { createFileRoute } from "@tanstack/react-router";
import { promises as fs } from "node:fs";
import path from "node:path";
import JSZip from "jszip";

const IGNORE = new Set([
  "node_modules",
  ".git",
  "dist",
  ".output",
  ".vinxi",
  ".tanstack",
  ".cache",
  ".turbo",
  ".vercel",
  ".netlify",
  ".wrangler",
  ".DS_Store",
]);

async function addDir(zip: JSZip, absDir: string, relDir: string) {
  const entries = await fs.readdir(absDir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE.has(entry.name)) continue;
    const abs = path.join(absDir, entry.name);
    const rel = relDir ? `${relDir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      await addDir(zip, abs, rel);
    } else if (entry.isFile()) {
      const data = await fs.readFile(abs);
      zip.file(rel, data);
    }
  }
}

export const Route = createFileRoute("/api/export-zip")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const root = process.cwd();
          const zip = new JSZip();
          await addDir(zip, root, "");
          const buf = await zip.generateAsync({
            type: "arraybuffer",
            compression: "DEFLATE",
            compressionOptions: { level: 6 },
          });
          return new Response(buf, {
            status: 200,
            headers: {
              "Content-Type": "application/zip",
              "Content-Disposition": `attachment; filename="studypilot-frontend.zip"`,
              "Cache-Control": "no-store",
            },
          });
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Failed to build zip";
          return new Response(
            JSON.stringify({
              error: msg,
              hint: "ZIP export reads source files from disk and works in the Lovable preview/dev environment. It is not available on the deployed serverless build — use GitHub sync or the editor's Download codebase button instead.",
            }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
