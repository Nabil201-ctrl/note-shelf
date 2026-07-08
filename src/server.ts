import http from "http";
import { readFileSync, existsSync } from "fs";
import { join, extname } from "path";
import { Note } from "./types";
import { loadNotes, saveNotes, searchNotes } from "./store";

const PORT = 4000;
const PUBLIC_DIR = join(__dirname, "..", "public");

let nextId = 1;

function initId(notes: Note[]) {
  if (notes.length > 0) {
    nextId = Math.max(...notes.map((n) => n.id)) + 1;
  }
}

function send(res: http.ServerResponse, status: number, data: unknown) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function parseBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function serveStatic(path: string, res: http.ServerResponse) {
  const filePath = join(PUBLIC_DIR, path === "/" ? "index.html" : path);
  if (!existsSync(filePath)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = extname(filePath);
  const types: Record<string, string> = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
  };

  res.writeHead(200, { "Content-Type": types[ext] || "text/plain" });
  res.end(readFileSync(filePath));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://localhost:${PORT}`);
  const method = req.method || "GET";

  if (url.pathname.startsWith("/api/")) {
    const notes = loadNotes();
    initId(notes);

    if (method === "GET" && url.pathname === "/api/notes") {
      const q = url.searchParams.get("q");
      return send(res, 200, q ? searchNotes(notes, q) : notes);
    }

    const match = url.pathname.match(/^\/api\/notes\/(\d+)$/);
    if (match) {
      const id = parseInt(match[1]);
      const note = notes.find((n) => n.id === id);

      if (method === "GET") {
        if (!note) return send(res, 404, { error: "not found" });
        return send(res, 200, note);
      }

      if (method === "PUT") {
        if (!note) return send(res, 404, { error: "not found" });
        const body = await parseBody(req);
        note.title = (body.title as string) || note.title;
        note.body = (body.body as string) || note.body;
        note.tags = (body.tags as string[]) || note.tags;
        note.updatedAt = new Date().toISOString();
        saveNotes(notes);
        return send(res, 200, note);
      }

      if (method === "DELETE") {
        const idx = notes.findIndex((n) => n.id === id);
        if (idx === -1) return send(res, 404, { error: "not found" });
        const removed = notes.splice(idx, 1)[0];
        saveNotes(notes);
        return send(res, 200, removed);
      }
    }

    if (method === "POST" && url.pathname === "/api/notes") {
      const body = await parseBody(req);
      const now = new Date().toISOString();
      const note: Note = {
        id: nextId++,
        title: (body.title as string) || "Untitled",
        body: (body.body as string) || "",
        tags: (body.tags as string[]) || [],
        createdAt: now,
        updatedAt: now,
      };
      notes.push(note);
      saveNotes(notes);
      return send(res, 201, note);
    }

    return send(res, 404, { error: "not found" });
  }

  serveStatic(url.pathname, res);
});

server.listen(PORT, () => {
  console.log(`Note Shelf running at http://localhost:${PORT}`);
});