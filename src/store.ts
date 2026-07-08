import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import { Note } from "./types";

const DATA_DIR = join(__dirname, "..", "data");
const DATA_FILE = join(DATA_DIR, "notes.json");

function ensureDataFile() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(DATA_FILE)) writeFileSync(DATA_FILE, "[]");
}

export function loadNotes(): Note[] {
  ensureDataFile();
  return JSON.parse(readFileSync(DATA_FILE, "utf-8"));
}

export function saveNotes(notes: Note[]) {
  ensureDataFile();
  writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
}

export function searchNotes(notes: Note[], query: string): Note[] {
  const q = query.toLowerCase();
  return notes.filter(
    (n) =>
      n.title.toLowerCase().includes(q) ||
      n.body.toLowerCase().includes(q) ||
      n.tags.some((t) => t.toLowerCase().includes(q))
  );
}