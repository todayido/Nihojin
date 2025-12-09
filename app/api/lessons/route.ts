import { promises as fs } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import type { WordItem } from "@/app/types";

const dataDir = path.join(process.cwd(), "data");
const linePattern = /^(.+?)\s*\[(.+?)\]\s*\((.+)\)/;

export async function GET() {
  try {
    const entries = await fs.readdir(dataDir);
    const lessonFiles = entries
      .filter((f) => /^desc\d+\.txt$/i.test(f))
      .sort((a, b) => {
        const na = Number(a.match(/\d+/)?.[0] ?? 0);
        const nb = Number(b.match(/\d+/)?.[0] ?? 0);
        return na - nb;
      });

    const lessons: { lesson: number; words: WordItem[] }[] = [];

    for (const file of lessonFiles) {
      const lessonNo = Number(file.match(/\d+/)?.[0] ?? 0);
      const content = await fs.readFile(path.join(dataDir, file), "utf-8");
      const lines = content.split(/\r?\n/).filter(Boolean);
      const words: WordItem[] = [];

      lines.forEach((line, idx) => {
        const m = line.match(linePattern);
        if (!m) return;
        const term = m[0].includes(" ") ? m[1].trim() : m[1].trim();
        const reading = m[2].trim();
        const meaning = m[3].trim();
        const id = `lesson${lessonNo}-${idx + 1}`;
        const course =
          lessonNo <= 24 ? "shinnihon-1" : lessonNo <= 28 ? "shinnihon-2" : "unknown";
        words.push({
          id,
          term,
          romaji: reading,
          meaning,
          lesson: lessonNo,
          order: idx + 1,
          course,
          expressions: [
            {
              label: term,
              register: "标准",
              note: meaning
            }
          ],
          answers: [],
          examples: []
        });
      });

      lessons.push({ lesson: lessonNo, words });
    }

    return NextResponse.json({ lessons });
  } catch (error) {
    console.error("Failed to load lessons", error);
    return NextResponse.json(
      { error: "Failed to load lessons" },
      { status: 500 }
    );
  }
}

